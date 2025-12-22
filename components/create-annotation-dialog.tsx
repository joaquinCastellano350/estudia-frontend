'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { NormalizedBox } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface CreateAnnotationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => Promise<void>;
  initialData?: {
    page: number;
    rect: NormalizedBox;
    text?: string;
  };
}

export function CreateAnnotationDialog({ open, onOpenChange, onSubmit, initialData }: CreateAnnotationDialogProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [kind, setKind] = useState<'highlight' | 'note' | 'flashcard'>('highlight');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Reset form when dialog opens with new data
  useEffect(() => {
    if (open && initialData) {
      setTitle('');
      setContent(initialData.text || '');
      setKind('highlight');
      setTags([]);
    }
  }, [open, initialData]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title && kind !== 'highlight') {
        // Validation could be stricter
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title,
        content,
        kind: kind.toUpperCase(),
        tags,
        visibility: 'PRIVATE',
        page: initialData?.page,
        rect: initialData?.rect
      });
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Annotation</DialogTitle>
          <DialogDescription>
            Create a highlight, note, or flashcard for this section.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="kind">Type</Label>
            <Select value={kind} onValueChange={(v: any) => setKind(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="highlight">Highlight</SelectItem>
                <SelectItem value="note">Note</SelectItem>
                <SelectItem value="flashcard">Flashcard</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="title">Title {kind === 'highlight' && '(Optional)'}</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="Key Concept" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="content">Content</Label>
            <Textarea 
                id="content" 
                value={content} 
                onChange={e => setContent(e.target.value)} 
                placeholder="Add your notes here..." 
                className="h-24"
            />
          </div>

           <div className="grid gap-2">
            <Label htmlFor="tags">Tags (Press Enter)</Label>
            <Input 
                id="tags" 
                value={tagInput} 
                onChange={e => setTagInput(e.target.value)} 
                onKeyDown={handleAddTag} 
                placeholder="important, exam-prep"
            />
            <div className="flex flex-wrap gap-1 mt-2">
                {tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                        {tag} &times;
                    </Badge>
                ))}
            </div>
          </div>
          
          <DialogFooter>
             <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
             <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
             </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
