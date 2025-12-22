"use client";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { useState, useRef, useEffect, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useResizeObserver } from "usehooks-ts";
import { Button } from "@/components/ui/button";
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize,
  RotateCw,
  Loader2,
  Highlighter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Annotation, NormalizedBox } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

// Configure PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  url: string;
  annotations?: Annotation[];
  onAnnotationClick?: (annotation: Annotation) => void;
  onCreateHighlight?: (
    page: number,
    rect: NormalizedBox,
    text?: string
  ) => void;
}

export function PDFViewer({
  url,
  annotations = [],
  onAnnotationClick,
  onCreateHighlight,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const { width = 0 } = useResizeObserver({
    ref: containerRef,
    box: "border-box",
  });

  // Update container width for fit-to-width
  useEffect(() => {
    if (width) setContainerWidth(width);
  }, [width]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.2, 3.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [currentRect, setCurrentRect] = useState<NormalizedBox | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!onCreateHighlight) return;
    // Only start drawing if tool is active or shift key is pressed (for demo, always active on page area if intended)
    // Let's rely on a specific mode or modifier key to differentiate from scrolling?
    // Actually, dragging on PDF usually selects text.
    // We will implement "Shift + Drag" to draw highlight rectangle.
    if (!e.shiftKey) return;

    e.preventDefault();
    const rect = pageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setIsDrawing(true);
    setStartPos({ x, y });
    setCurrentRect({ x, y, w: 0, h: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !startPos || !pageRef.current) return;

    const rect = pageRef.current.getBoundingClientRect();
    const currentX = (e.clientX - rect.left) / rect.width;
    const currentY = (e.clientY - rect.top) / rect.height;

    const x = Math.min(startPos.x, currentX);
    const y = Math.min(startPos.y, currentY);
    const w = Math.abs(currentX - startPos.x);
    const h = Math.abs(currentY - startPos.y);

    setCurrentRect({ x, y, w, h });
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentRect) return;
    setIsDrawing(false);
    if (currentRect.w > 0.01 && currentRect.h > 0.01) {
      // Min size threshold
      onCreateHighlight?.(pageNumber, currentRect);
    }
    setCurrentRect(null);
    setStartPos(null);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-100 dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800">
      {/* Toolbar */}
      <div className="h-12 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between px-4 shadow-sm z-10">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => p - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-16 text-center">
            {pageNumber} / {numPages || "-"}
          </span>
          <Button
            variant="ghost"
            size="icon"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => p + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
          <Button variant="ghost" size="icon" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-2" />
          <Button variant="ghost" size="icon" onClick={handleRotate}>
            <RotateCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Viewer */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto relative p-8 flex justify-center"
      >
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading PDF...
            </div>
          }
          className="shadow-2xl"
        >
          <div
            ref={pageRef}
            className="relative"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ cursor: isDrawing ? "crosshair" : "text" }}
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              width={
                containerWidth ? Math.min(containerWidth - 64, 1000) : undefined
              }
              rotate={rotation}
              className="bg-white"
              renderAnnotationLayer={true} // For links
              renderTextLayer={true} // For text selection
            />

            {/* Highlights Overlay */}
            {annotations
              .filter((a) =>
                a.reference_annotation?.some((r) => r.page === pageNumber)
              )
              .map((a) =>
                a.reference_annotation
                  ?.filter((r) => r.page === pageNumber)
                  .map((r, i) =>
                    r.coordinates?.map((box, j) => (
                      <div
                        key={`${a.id}-${i}-${j}`}
                        className="absolute bg-yellow-300/40 mix-blend-multiply hover:bg-yellow-300/60 cursor-pointer border border-transparent hover:border-yellow-500 transition-colors"
                        style={{
                          left: `${box.x * 100}%`,
                          top: `${box.y * 100}%`,
                          width: `${box.w * 100}%`,
                          height: `${box.h * 100}%`,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAnnotationClick?.(a);
                        }}
                      />
                    ))
                  )
              )}

            {/* Drawing Rectangle */}
            {currentRect && (
              <div
                className="absolute border-2 border-indigo-500 bg-indigo-500/20 z-50 pointer-events-none"
                style={{
                  left: `${currentRect.x * 100}%`,
                  top: `${currentRect.y * 100}%`,
                  width: `${currentRect.w * 100}%`,
                  height: `${currentRect.h * 100}%`,
                }}
              />
            )}
          </div>
        </Document>
      </div>

      {/* Hint */}
      <div className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 p-2 text-center text-xs text-muted-foreground">
        Hold <strong>Shift</strong> and drag to create a highlight annotation.
      </div>
    </div>
  );
}
