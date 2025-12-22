'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { SearchResult } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Search as SearchIcon, FileText, MessageSquare, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDebounceValue } from 'usehooks-ts';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debouncedValue , setDebouncedValue] = useDebounceValue(query, 500);

  const { data: results, isLoading } = useQuery<SearchResult[]>({
    queryKey: ['search', debouncedValue],
    queryFn: async () => {
      if (!debouncedValue) return [];
      const res = await api.get(`/search?q=${debouncedValue}`);
      return res.data;
    },
    enabled: !!debouncedValue,
  });

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Search</h1>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 h-12 text-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
            placeholder="Search documents, notes, tags..."
            autoFocus
          />
        </div>
      </div>

      <div className="space-y-4">
        {isLoading && (
           <div className="flex justify-center py-8">
             <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
           </div>
        )}

        {!isLoading && debouncedValue && results?.length === 0 && (
           <div className="text-center py-8 text-muted-foreground">
             No results found for "{debouncedValue}".
           </div>
        )}

        {results?.map((result, i) => (
          <Link 
             key={i} // in real app use result.hit.id + type
             href={
                result.type === 'document' 
                  ? `/app/documents/${result.id}` 
                  : `/app/documents/${result.documentId}?annotationId=${result.id}`
             }
          >
            <Card className="hover:border-indigo-500 transition-colors cursor-pointer mb-4 border-zinc-200 dark:border-zinc-800">
              <CardContent className="p-4">
                 <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 mb-2">
                       {result.type === 'document' ? (
                          <Badge variant="outline" className="flex items-center gap-1 bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200">
                             <FileText className="h-3 w-3" />
                             Document
                          </Badge>
                       ) : (
                          <Badge variant="outline" className="flex items-center gap-1 bg-amber-50 text-amber-700 hover:bg-amber-50 border-amber-200">
                             <MessageSquare className="h-3 w-3" />
                             Annotation
                          </Badge>
                       )}
                       {result.snippet && <span className="text-xs text-muted-foreground">Rank: {result.rank}</span>}
                    </div>
                 </div>
                 
                 <h3 className="font-semibold text-lg text-indigo-600 dark:text-indigo-400 mb-1">
                    {result.name || result.title || 'Untitled'}
                 </h3>
                 
                 {result.snippet ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400" dangerouslySetInnerHTML={{ __html: result.snippet }} />
                 ) : (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                       {'No preview available'}
                    </p>
                 )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
