import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { ScriptGenerator } from './components/ScriptGenerator';
import { Loader } from './components/Loader';
import { getRenameSuggestions } from './services/geminiService';
import type { RenameInfo } from './types';
import { MetadataTable } from './components/MetadataTable';

const sanitizePathSegment = (segment: string): string => {
    if (!segment) return '';
    // Replace colon with a hyphen, which is a common convention for subtitles.
    let sanitized = segment.replace(/:/g, ' - ');
    // Remove other invalid filesystem characters.
    sanitized = sanitized.replace(/[<>"/\\|?*]/g, '');
    // Replace multiple spaces with a single space and trim.
    sanitized = sanitized.replace(/\s\s+/g, ' ').trim();
    return sanitized;
}

const sanitizeFullPath = (fullPath: string | null): string | null => {
    if (!fullPath) return null;
    return fullPath.split('/').map(sanitizePathSegment).join('/');
}


const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [renameData, setRenameData] = useState<RenameInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [processed, setProcessed] = useState<boolean>(false);
  const [skippedFileCount, setSkippedFileCount] = useState<number>(0);

  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
    setRenameData([]);
    setError(null);
    setProcessed(false);
    setSkippedFileCount(0);
  };

  const processFiles = useCallback(async () => {
    if (files.length === 0) {
      setError('Please select a folder with files first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRenameData([]);
    setSkippedFileCount(0);

    try {
      const filesToProcess = files.filter(file => {
        const path = (file as any).webkitRelativePath || file.name;
        return !path.toLowerCase().split('/').includes('plex versions');
      });
      
      const skippedCount = files.length - filesToProcess.length;
      setSkippedFileCount(skippedCount);

      if (filesToProcess.length === 0 && files.length > 0) {
        setError("All selected files are inside 'Plex Versions' folders and were skipped.");
        setProcessed(true);
        setIsLoading(false);
        // Create dummy data to show in table
        const skippedData: RenameInfo[] = files.map(file => ({
            originalFile: file, newProposedPath: null, status: 'skipped', mediaType: null, title: null, year: null, season: null, episode: null, collection: null,
        }));
        setRenameData(skippedData);
        return;
      }
      
      const pathsToProcess = filesToProcess.map(file => (file as any).webkitRelativePath || file.name);
      const suggestions = await getRenameSuggestions(pathsToProcess);

      const newRenameData: RenameInfo[] = files.map(file => {
        const path = (file as any).webkitRelativePath || file.name;
        
        if (path.toLowerCase().split('/').includes('plex versions')) {
          return {
            originalFile: file, newProposedPath: null, status: 'skipped', mediaType: null, title: null, year: null, season: null, episode: null, collection: null,
          };
        }

        const suggestion = suggestions.find(s => s.originalPath === path);
        
        const originalExtension = file.name.slice(file.name.lastIndexOf('.'));
        
        // Sanitize path components to remove illegal characters
        const collection = sanitizeFullPath(suggestion?.collection || null);
        const newPathWithoutExt = sanitizeFullPath(suggestion?.newProposedPathWithoutExt || null);
        
        let finalPathWithoutExt = newPathWithoutExt;
        if (collection && newPathWithoutExt) {
            finalPathWithoutExt = `${collection}/${newPathWithoutExt}`;
        }
        
        const newPath = finalPathWithoutExt ? `${finalPathWithoutExt}${originalExtension}` : null;
        
        return {
          originalFile: file,
          newProposedPath: newPath,
          status: newPath ? 'success' : 'fail',
          mediaType: suggestion?.mediaType || null,
          title: suggestion?.title || null, // Keep original title for display
          year: suggestion?.year || null,
          season: suggestion?.season || null,
          episode: suggestion?.episode || null,
          collection: collection, // Use the sanitized collection name
        };
      });

      setRenameData(newRenameData);
      setProcessed(true);
    } catch (err) {
      console.error(err);
      setError('Failed to get renaming suggestions. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  }, [files]);

  const resetState = () => {
    setFiles([]);
    setRenameData([]);
    setError(null);
    setProcessed(false);
    setSkippedFileCount(0);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full">
        <Header />
        <main className="mt-8">
          {!processed && (
            <div className="space-y-6">
              <FileUploader onFilesSelected={handleFilesSelected} />
              {files.length > 0 && (
                <div className="text-center">
                  <button
                    onClick={processFiles}
                    disabled={isLoading}
                    className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    {isLoading ? 'Analyzing...' : `Analyze ${files.length} File(s)`}
                  </button>
                </div>
              )}
            </div>
          )}

          {isLoading && <Loader />}

          {error && (
            <div className="mt-6 bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {processed && renameData.length > 0 && (
            <div className="space-y-8 mt-6">
              {skippedFileCount > 0 && (
                 <div className="bg-blue-900/50 border border-blue-700 text-blue-200 px-4 py-3 rounded-lg text-center" role="status">
                    <strong>Info:</strong> {skippedFileCount} file(s) inside 'Plex Versions' folders were automatically skipped.
                </div>
              )}
              <MetadataTable data={renameData} />
              <ScriptGenerator data={renameData} />
              <div className="text-center">
                 <button
                    onClick={resetState}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                  >
                    Start Over
                  </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;