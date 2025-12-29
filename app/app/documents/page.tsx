"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import { Document } from "@/lib/types";
import {
  LayoutGrid,
  List as ListIcon,
  FileText,
  MoreVertical,
  Clock,
  Search,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { UploadDocumentModal } from "@/components/upload-document-modal";
import { UpdateDocumentModal } from "@/components/update-document-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function DocumentsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "name">("recent");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingDocument, setDeletingDocument] = useState<Document | null>(
    null
  );

  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["documents"],
    queryFn: async () => {
      try {
        const res = await api.get("/documents");
        return res.data;
      } catch (err) {
        // Return empty array for demo if backend fails or 404
        // console.error(err);
        return [];
      }
    },
  });

  const handleEdit = (doc: Document) => {
    setEditingDocument(doc);
    setIsUpdateModalOpen(true);
  };

  const handleDelete = (doc: Document) => {
    setDeletingDocument(doc);
    setIsDeleteModalOpen(true);
  };

  const deleteMutation = useMutation({
    mutationFn: async (documentId: Document["id"]) => {
      await api.delete(`/documents/${documentId}`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
      setIsDeleteModalOpen(false);
      setDeletingDocument(null);
    },
    onError: () => {
      // Keep UX simple; just close the dialog on error.
      setIsDeleteModalOpen(false);
      setDeletingDocument(null);
    },
  });

  const filteredDocs = documents
    ?.filter((doc) => doc.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

  return (
    <div className="p-8 space-y-8 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Documents
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your knowledge base
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md"
            onClick={() => setIsUploadModalOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Upload PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter documents..."
            className="pl-9 bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Select
            value={sortBy}
            onValueChange={(v: "recent" | "name") => setSortBy(v)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently Added</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center border rounded-md border-zinc-200 dark:border-zinc-800 p-1 bg-zinc-50 dark:bg-zinc-950">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView("grid")}
              className={
                view === "grid"
                  ? "bg-white dark:bg-zinc-800 shadow-sm"
                  : "text-muted-foreground"
              }
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView("list")}
              className={
                view === "list"
                  ? "bg-white dark:bg-zinc-800 shadow-sm"
                  : "text-muted-foreground"
              }
            >
              <ListIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredDocs && filteredDocs.length > 0 ? (
        view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-8">
            {filteredDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onEdit={() => handleEdit(doc)}
                onDelete={() => handleDelete(doc)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2 pb-8">
            {filteredDocs.map((doc) => (
              <DocumentListItem
                key={doc.id}
                doc={doc}
                onEdit={() => handleEdit(doc)}
                onDelete={() => handleDelete(doc)}
              />
            ))}
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
            <FileText className="h-10 w-10 text-zinc-400" />
          </div>
          <h3 className="text-lg font-medium">No documents found</h3>
          <p className="text-muted-foreground max-w-sm mt-2">
            Upload a PDF to start annotating and building your knowledge vault.
          </p>
          <Button
            className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white"
            variant="default"
            onClick={() => setIsUploadModalOpen(true)}
          >
            Upload PDF
          </Button>
        </div>
      )}

      <UploadDocumentModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
      />

      <UpdateDocumentModal
        open={isUpdateModalOpen}
        onOpenChange={setIsUpdateModalOpen}
        document={editingDocument}
      />

      <AlertDialog
        open={isDeleteModalOpen}
        onOpenChange={(open) => {
          setIsDeleteModalOpen(open);
          if (!open) setDeletingDocument(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-50">
                {deletingDocument?.name || "this document"}
              </span>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={!deletingDocument || deleteMutation.isPending}
              onClick={(e) => {
                // Prevent the dialog from closing immediately; close on mutation callbacks.
                e.preventDefault();
                if (!deletingDocument) return;
                deleteMutation.mutate(deletingDocument.id);
              }}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DocumentCard({
  doc,
  onEdit,
  onDelete,
}: {
  doc: Document;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-zinc-200 dark:border-zinc-800 overflow-hidden h-full flex flex-col relative">
      <Link
        href={`/app/documents/${doc.id}`}
        className="absolute inset-0 z-0"
      />
      <div className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 relative flex items-center justify-center group-hover:bg-zinc-50 dark:group-hover:bg-zinc-800 transition-colors z-10 pointer-events-none">
        {/* Placeholder for PDF thumbnail */}
        <FileText className="h-16 w-16 text-zinc-300 group-hover:scale-110 transition-transform duration-300" />
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full shadow-sm bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit();
              }}
            >
              Edit Details
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-600 dark:text-red-400"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete();
              }}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CardContent className="p-4 flex-1 z-10 pointer-events-none">
        <h3
          className="font-semibold text-zinc-900 dark:text-zinc-50 truncate mb-1"
          title={doc.name}
        >
          {doc.name}
        </h3>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true })}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between z-10 pointer-events-none">
        <Badge
          variant="outline"
          className="text-xs font-normal border-zinc-200 dark:border-zinc-700"
        >
          {doc.mimeType?.split("/")[1]?.toUpperCase() || "PDF"}
        </Badge>
        <Badge
          variant={doc.visibility === "PRIVATE" ? "secondary" : "default"}
          className="text-[10px] h-5"
        >
          {doc.visibility}
        </Badge>
      </CardFooter>
    </Card>
  );
}

function DocumentListItem({
  doc,
  onEdit,
  onDelete,
}: {
  doc: Document;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="relative group">
      <Link
        href={`/app/documents/${doc.id}`}
        className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-md transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-medium text-zinc-900 dark:text-zinc-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {doc.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              Added{" "}
              {formatDistanceToNow(new Date(doc.created_at), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="outline" className="hidden md:inline-flex">
            {doc.visibility}
          </Badge>
          <div className="z-20 relative">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEdit();
                  }}
                >
                  Edit Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-600 dark:text-red-400"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Link>
    </div>
  );
}
