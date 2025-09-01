export interface RenameInfo {
  originalFile: File;
  newProposedPath: string | null; // Full new path with extension, e.g., "New Movie (2023)/New Movie (2023).mkv"
  status: 'success' | 'fail' | 'skipped';
  mediaType: 'Movie' | 'TV Show' | null;
  title: string | null;
  year: number | null;
  season: number | null;
  episode: number | null;
  collection: string | null;
}

export interface RenameSuggestion {
  originalPath: string; // Original relative path
  newProposedPathWithoutExt: string | null; // e.g., "Movie Title (2018)/Movie Title (2018)"
  mediaType: 'Movie' | 'TV Show' | null;
  title: string | null;
  year: number | null;
  season: number | null;
  episode: number | null;
  collection: string | null;
}