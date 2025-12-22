'use client';

import { Annotation } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Search, X, MessageSquare, BookOpen, PenTool } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface NotesPanelProps {
  annotations: Annotation[];
  activeAnnotationId?: string | null;
  onAnnotationClick: (id: string) => void;
  onClose?: () => void;
}

export function NotesPanel({ annotations, activeAnnotationId, onAnnotationClick, onClose }: NotesPanelProps) {
  const [search, setSearch] = useState('');

  const filtered = annotations.filter(a => 
    a.title?.toLowerCase().includes(search.toLowerCase()) || 
    a.content?.toLowerCase().includes(search.toLowerCase()) ||
    a.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const getIcon = (kind: string) => {
    switch (kind) {
      case 'note': return <MessageSquare className="h-4 w-4" />;
      case 'flashcard': return <BookOpen className="h-4 w-4" />;
      default: return <PenTool className="h-4 w-4" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 w-80 lg:w-96 shadow-xl">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
         <h3 className="font-semibold text-lg">Annotations</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden">
            <X className="h-4 w-4" />
          </Button>
      </div>
      
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
         <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search notes..." 
              className="pl-9" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
         </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
               No annotations found.
            </div>
          ) : (
            filtered.map(a => (
              <div 
                key={a.id}
                onClick={() => onAnnotationClick(a.id)}
                className={`
                  p-4 rounded-lg border transition-all cursor-pointer space-y-2
                  ${activeAnnotationId === a.id 
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-sm' 
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/50'
                  }
                `}
              >
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <span className={`p-1.5 rounded-md ${activeAnnotationId === a.id ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'}`}>
                         {getIcon(a.kind)}
                       </span>
                       <span className="font-medium text-sm">{a.kind === 'highlight' ? 'Highlight' : a.kind.charAt(0).toUpperCase() + a.kind.slice(1)}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                    </span>
                 </div>
                 
                 {a.title && <h4 className="font-semibold text-sm">{a.title}</h4>}
                 {a.content && <p className="text-sm text-muted-foreground line-clamp-3">{a.content}</p>}
                 
                 {a.tags.length > 0 && (
                   <div className="flex flex-wrap gap-1 pt-1">
                      {a.tags.map(t => (
                        <Badge key={t} variant="secondary" className="text-[10px] h-5 px-1.5">#{t}</Badge>
                      ))}
                   </div>
                 )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
