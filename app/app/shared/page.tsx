"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { SharedAnnotation } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";

export default function SharedPage() {
  const { data: sharedItems, isLoading } = useQuery<SharedAnnotation[]>({
    queryKey: ["shared-annotations"],
    queryFn: async () => {
      try {
        const res = await api.get("/annotations/shared");
        return res.data;
      } catch (err) {
        return [];
      }
    },
  });

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Shared with Me</h1>
        <p className="text-muted-foreground mt-1">
          Annotations and notes shared by your team.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : sharedItems?.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <h3 className="text-lg font-medium">No shared items</h3>
          <p className="text-muted-foreground">
            When someone shares an annotation with you, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sharedItems?.map((item, i) => (
            <Card key={i} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {(item.annotation as any).documentName || "Unknown Document"}
                </CardTitle>
                <Badge
                  variant={
                    item.permission === "WRITE" ? "default" : "secondary"
                  }
                >
                  {item.permission}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">
                    Shared by User
                  </span>
                </div>

                <div className="mb-4 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-md text-sm border border-zinc-100 dark:border-zinc-800">
                  <p className="font-medium mb-1">
                    {item.annotation.title || "Untitled Note"}
                  </p>
                  <p className="text-muted-foreground line-clamp-2">
                    {item.annotation.content}
                  </p>
                </div>

                <Link
                  href={`/app/documents/${item.annotation.documentId}?annotationId=${item.annotation.id}`}
                >
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="mr-2 h-3 w-3" />
                    View in Document
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
