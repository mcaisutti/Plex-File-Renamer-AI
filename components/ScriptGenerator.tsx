
import React, { useState, useMemo } from 'react';
import type { RenameInfo } from '../types';
import { CopyIcon } from './icons/CopyIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface ScriptGeneratorProps {
  data: RenameInfo[];
}

type OsType = 'linux' | 'windows';

export const ScriptGenerator: React.FC<ScriptGeneratorProps> = ({ data }) => {
  const [os, setOs] = useState<OsType>('linux');
  const [copied, setCopied] = useState(false);

  const successfulRenames = useMemo(() => data.filter(item => item.status === 'success' && item.newProposedPath), [data]);

  const scriptContent = useMemo(() => {
    if (os === 'windows') {
        const commandBlocks = successfulRenames.map(item => {
            const originalPath = ((item.originalFile as any).webkitRelativePath || item.originalFile.name).replace(/\//g, '\\');
            const newPath = item.newProposedPath!.replace(/\//g, '\\');

            const lastBackslashIndex = newPath.lastIndexOf('\\');
            const newDir = lastBackslashIndex > -1 ? newPath.substring(0, lastBackslashIndex) : null;

            const commands = [];
            if (newDir) {
                commands.push(`md "${newDir}"`);
            }
            commands.push(`move ".\\${originalPath}" ".\\${newPath}"`);
            
            return commands.join('\r\n');
        });

        return [
            '@echo off',
            'REM This command ensures the script runs from its own directory.',
            'pushd "%~dp0"',
            '',
            ...commandBlocks
        ].join('\r\n\r\n');
    }

    // Linux/macOS
    const lines = successfulRenames.map(item => {
        const originalPath = (item.originalFile as any).webkitRelativePath || item.originalFile.name;
        const newPath = item.newProposedPath!;
        
        const lastSlashIndex = newPath.lastIndexOf('/');
        const newDir = lastSlashIndex > -1 ? newPath.substring(0, lastSlashIndex) : null;
        
        const commands = [];
        if (newDir) {
            commands.push(`mkdir -p "./${newDir}"`);
        }
        commands.push(`mv "./${originalPath}" "./${newPath}"`);
        
        return commands.join('\n');
    });

    return lines.join('\n\n');
  }, [os, successfulRenames]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(scriptContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadScript = () => {
    const fileExtension = os === 'windows' ? '.bat' : '.sh';
    const mimeType = 'text/plain';
    const blob = new Blob([scriptContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rename_files${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (successfulRenames.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl p-6">
      <h3 className="text-xl font-bold text-white mb-4">Renaming Script</h3>
      <p className="text-gray-400 mb-4">
        <strong>Important:</strong> Save and run this script from <strong>inside</strong> the root folder you selected. It will create new directories and move your files. Old, empty directories will not be removed automatically.
      </p>

      <div className="flex items-center space-x-4 mb-4">
        <span className="text-sm font-medium text-gray-300">Select your Operating System:</span>
        <div className="flex bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setOs('linux')}
            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
              os === 'linux' ? 'bg-yellow-500 text-gray-900' : 'text-gray-300 hover:bg-gray-600'
            }`}
          >
            macOS / Linux
          </button>
          <button
            onClick={() => setOs('windows')}
            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
              os === 'windows' ? 'bg-yellow-500 text-gray-900' : 'text-gray-300 hover:bg-gray-600'
            }`}
          >
            Windows
          </button>
        </div>
      </div>
      
      <div className="relative bg-gray-900 rounded-md p-4 font-mono text-sm text-gray-200 max-h-64 overflow-y-auto">
        <div className="absolute top-2 right-2 flex space-x-2">
            <button onClick={copyToClipboard} className="p-1.5 bg-gray-700 rounded-md hover:bg-gray-600 text-gray-300 transition-colors" title="Copy to clipboard">
                {copied ? <span className="text-xs text-green-400">Copied!</span> : <CopyIcon className="w-4 h-4" />}
            </button>
             <button onClick={downloadScript} className="p-1.5 bg-gray-700 rounded-md hover:bg-gray-600 text-gray-300 transition-colors" title="Download script">
                <DownloadIcon className="w-4 h-4" />
            </button>
        </div>
        <pre><code>{scriptContent}</code></pre>
      </div>
    </div>
  );
};
