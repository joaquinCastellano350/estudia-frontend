"use client";

import { use, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import {
  Annotation,
  Document as DocumentType,
  NormalizedBox,
} from "@/lib/types";
import { PDFViewer } from "@/components/pdf-viewer";
import { NotesPanel } from "@/components/notes-panel";
import { CreateAnnotationDialog } from "@/components/create-annotation-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ChevronLeft, Share, MessageSquare } from "lucide-react";
import Link from "next/link";

// Next.js 15+ allows async params in page props but we are client side mostly.
// Actually, params is a promise in recent Next.js versions for Server Components,
// but since we use 'use client', we can unwrap it or use `use()`.
// However, standard request is `params: { id: string }`.
// Wait, in Next.js 15 (if used) params is async. The package.json says "next": "16.0.10" ??
// package.json says "next": "16.0.10" which is likely a canary or rc, aka Next.js 15 (canary).
// The user said "Next.js (App Router)".
// I will use `use(params)` pattern if needed, or just type it safely.
// Let's assume standard `params` prop for now, but wrapped in `Promise` if Next 15.
// "estudia-frontend" version 0.1.0.
// I'll use `React.use()` for params just to be safe with modern Next.js patterns.

export default function DocumentWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [showNotes, setShowNotes] = useState(true);
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(
    null
  );

  // Dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newAnnotationData, setNewAnnotationData] = useState<
    { page: number; rect: NormalizedBox } | undefined
  >(undefined);

  // 1. Fetch Document Metadata
  const {
    data: document,
    isLoading: docLoading,
    error: docError,
  } = useQuery<DocumentType>({
    queryKey: ["document", id],
    queryFn: async () => {
      const res = await api.get(`/documents/${id}`);
      return res.data;
    },
    retry: false,
  });

  // 2. Fetch Download URL
  const { data: downloadUrl, isLoading: urlLoading } = useQuery<{
    url: string;
    expiresAt: string;
  }>({
    queryKey: ["document-download", id],
    queryFn: async () => {
      const res = await api.get(`/documents/${id}/download`);
      return res.data;
    },
    enabled: !!document,
    staleTime: 5 * 60 * 1000,
  });

  // 3. Fetch Annotations
  const { data: annotations, isLoading: notesLoading } = useQuery<Annotation[]>(
    {
      queryKey: ["annotations", id],
      queryFn: async () => {
        const res = await api.get(`/annotations?documentId=${id}`);
        return res.data;
      },
      enabled: !!document,
    }
  );

  // Mutations
  const createAnnotationMutation = useMutation({
    mutationFn: async (data: any) => {
      // 1. Create Annotation
      const annRes = await api.post("/annotations", {
        documentId: id,
        title: data.title,
        content: data.content,
        kind: data.kind,
        tags: data.tags,
        visibility: "PRIVATE", // Default
      });
      const annotationId = annRes.data.id;

      // 2. Create Reference if we have coords
      if (data.rect) {
        await api.post("/annotations/references", {
          annotationId,
          page: data.page,
          coordinates: [data.rect],
        });
      }
      return annRes.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["annotations", id] });
      toast.success("Annotation saved");
    },
    onError: () => {
      toast.error("Failed to save annotation");
    },
  });

  const handleCreateHighlight = (page: number, rect: NormalizedBox) => {
    setNewAnnotationData({ page, rect });
    setCreateDialogOpen(true);
    if (!showNotes) setShowNotes(true);
  };

  const handleAnnotationClick = (ann: Annotation) => {
    setActiveAnnotationId(ann.id);
    if (!showNotes) setShowNotes(true);
  };

  const handleNoteClick = (annId: string) => {
    setActiveAnnotationId(annId);
    // Scroll to annotation in PDF?
    // We would need to expose a method ref from PDFViewer to jump to page.
    // For now, simpler sync.
    const ann = annotations?.find((a) => a.id === annId);
    if (
      ann &&
      ann.reference_annotation &&
      ann.reference_annotation.length > 0
    ) {
      // We could implement "jump to page" if we lifted page state up.
      toast.info(`Go to page ${ann.reference_annotation[0].page}`);
    }
  };

  if (docLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Skeleton className="h-[80vh] w-[80vh] rounded-xl" />
      </div>
    );
  }

  if (docError || !document) {
    if (docError || document === null) {
      // In real app, check 404
      // return notFound();
    }
  }

  return (
    <div className="h-full flex flex-col bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Toolbar Header for Workspace */}
      <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between px-4 z-20 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-4 overflow-hidden">
          <Link href="/app/documents">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex flex-col overflow-hidden">
            <h1 className="font-semibold text-sm truncate max-w-[200px] md:max-w-md">
              {document?.name || "Untitled Document"}
            </h1>
            <span className="text-xs text-muted-foreground hidden md:inline-block">
              Last edited today
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowNotes(!showNotes)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            {showNotes ? "Hide Notes" : "Show Notes"}
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 relative bg-zinc-100 dark:bg-zinc-900 overflow-hidden flex flex-col">
          {downloadUrl ? (
            <PDFViewer
              url={downloadUrl.url}
              annotations={annotations || []}
              onCreateHighlight={handleCreateHighlight}
              onAnnotationClick={handleAnnotationClick}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              {urlLoading
                ? "Preparing document..."
                : "Failed to load document."}
            </div>
          )}
        </main>

        {/* Notes Panel */}
        {showNotes && (
          <aside className="h-full border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 z-10 w-80 lg:w-96 flex-shrink-0 transition-all duration-300 transform">
            <NotesPanel
              annotations={annotations || []}
              activeAnnotationId={activeAnnotationId}
              onAnnotationClick={handleNoteClick}
              onClose={() => setShowNotes(false)}
            />
          </aside>
        )}
      </div>

      <CreateAnnotationDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        initialData={newAnnotationData}
        onSubmit={createAnnotationMutation.mutateAsync}
      />
    </div>
  );
}
