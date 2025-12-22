export interface User {
  id: string;
  email: string;
  name?: string;
  lastname?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Document {
  id: string;
  name: string;
  description?: string;
  folderId?: string;
  mimeType: string;
  sizeBytes: number;
  visibility: "PRIVATE" | "PUBLIC" | "SHARED";
  created_at: string;
}

export interface NormalizedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Reference {
  id: string;
  annotationId: string;
  page?: number;
  cite?: string;
  coordinates?: NormalizedBox[];
}

export interface Annotation {
  id: string;
  documentId: string;
  title?: string;
  content?: string;
  kind: "highlight" | "note" | "flashcard"; // expanded based on "Study Knowledge Vault" context
  visibility: "private" | "public" | "shared";
  tags: string[];
  created_at: string;
  reference_annotation?: Reference[];
}

export interface SharedAnnotation {
  annotation: Annotation;
  permission: "READ" | "WRITE";
}

export interface SearchResult {
  type: "annotation" | "document";
  id: string;
  documentId?: string;
  title?: string | null;
  name?: string;
  snippet: string;
  rank: number;
  createdAt: string;
}
