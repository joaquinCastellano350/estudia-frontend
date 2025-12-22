# Estudia Frontend - Study Knowledge Vault

A premium Next.js frontend for managing and annotating PDF documents.

## Features
- **Authentication**: Secure login/register flow.
- **Documents**: Manage PDFs, grid/list views, filtering.
- **PDF Workspace**: Advanced PDF viewer with zoom, rotation, and navigation.
- **Annotations**: Highlight text (Shift+Drag), create notes, flashcards.
- **Search**: Global search across documents and annotations.
- **Sharing**: View shared annotations.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Setup**:
   Copy `env.example` to `.env.local` (if not already created) and configure:
   ```bash
   cp env.example .env.local
   ```
   Set `NEXT_PUBLIC_API_BASE_URL` to your backend URL (default: `http://localhost:3000`).

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Development Notes
- **PDF Worker**: Configured globally in `components/pdf-viewer.tsx` using unpkg.
- **UI Components**: Built with shadcn/ui.
- **Icons**: Lucide React.
- **State**: Zustand (Auth) + React Query (Data).
