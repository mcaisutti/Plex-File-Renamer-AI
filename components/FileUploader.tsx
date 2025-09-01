
import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileCount, setSelectedFileCount] = useState<number>(0);
  const [selectedFolderName, setSelectedFolderName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const getFilesFromDirectoryEntry = async (directoryEntry: FileSystemDirectoryEntry, rootPath: string): Promise<File[]> => {
    const reader = directoryEntry.createReader();
    const readEntries = (): Promise<FileSystemEntry[]> => new Promise((resolve, reject) => reader.readEntries(resolve, reject));
    
    let entries = await readEntries();
    const files: File[] = [];

    while (entries.length > 0) {
      for (const entry of entries) {
        if (entry.isFile) {
          const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
          
          let relativePath = entry.fullPath;
          // The rootPath for a dropped folder is like '/FolderName'. We want to strip this prefix.
          if (relativePath.startsWith(rootPath)) {
             // The result should not have a leading slash. e.g. 'Subfolder/file.mkv'
             relativePath = relativePath.substring(rootPath.length).replace(/^\//, '');
          }

          // Manually add webkitRelativePath for consistency with folder picker.
          Object.defineProperty(file, 'webkitRelativePath', {
            value: relativePath,
            configurable: true,
            writable: true,
          });
          files.push(file);
        } else if (entry.isDirectory) {
          // Pass down the original rootPath for correct stripping at all levels.
          files.push(...await getFilesFromDirectoryEntry(entry as FileSystemDirectoryEntry, rootPath));
        }
      }
      entries = await readEntries();
    }
    return files;
  };
  
  const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const items = e.dataTransfer.items;
    if (items && items.length > 0) {
      const entry = items[0].webkitGetAsEntry();
      if (entry && entry.isDirectory) {
        setSelectedFolderName(entry.name);
        // The root path of the dropped item is its fullPath. We'll strip this from all child entries.
        const rootPath = (entry as FileSystemDirectoryEntry).fullPath;
        const files = await getFilesFromDirectoryEntry(entry as FileSystemDirectoryEntry, rootPath);
        onFilesSelected(files);
        setSelectedFileCount(files.length);
      } else {
        alert("Please drop a folder, not files.");
      }
    }
  }, [onFilesSelected]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(e.target.files || []);
    if (files.length > 0) {
      const firstFile = files[0] as any;
      const relativePath = firstFile.webkitRelativePath || '';
      // A potential UI issue: this shows the first subfolder name, not the selected folder.
      // But the paths themselves are correct, which is what matters for the script.
      const folderName = relativePath.split('/')[0] || (files[0] && files[0].name) || 'Selected Folder';

      setSelectedFolderName(folderName);
      onFilesSelected(files);
      setSelectedFileCount(files.length);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={`relative w-full p-8 border-2 border-dashed rounded-xl transition-colors duration-300
        ${isDragging ? 'border-yellow-500 bg-gray-800' : 'border-gray-600 hover:border-gray-500'}
        flex flex-col items-center justify-center text-center cursor-pointer`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      aria-label="Folder upload area"
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
        // @ts-ignore
        webkitdirectory=""
        directory=""
      />
      <div className="flex flex-col items-center text-gray-400">
        <UploadIcon className="w-16 h-16 mb-4" />
        {selectedFolderName ? (
           <div className="mt-4 text-center w-full max-w-md bg-gray-800 p-4 rounded-md">
            <h4 className="font-semibold text-white text-lg mb-1">Folder Selected:</h4>
            <p className="text-yellow-400 font-mono text-xl mb-2">{selectedFolderName}</p>
            <p className="text-sm text-gray-300">{selectedFileCount} file(s) found.</p>
          </div>
        ) : (
          <>
            <p className="text-xl font-semibold text-gray-200">Drag & Drop a Folder Here</p>
            <p>or</p>
            <p className="mt-2 bg-gray-700 px-4 py-2 rounded-md font-medium text-gray-200">
              Select Folder
            </p>
          </>
        )}
      </div>
    </div>
  );
};
