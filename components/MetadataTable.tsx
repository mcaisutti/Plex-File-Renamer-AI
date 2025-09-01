import React from 'react';
import type { RenameInfo } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';

interface MetadataTableProps {
  data: RenameInfo[];
}

const StatusBadge: React.FC<{ status: 'success' | 'fail' | 'skipped' }> = ({ status }) => {
  switch (status) {
    case 'success':
      return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-900 text-green-300">Success</span>;
    case 'fail':
      return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-900 text-red-300">Failed</span>;
    case 'skipped':
      return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-700 text-gray-300">Skipped</span>;
    default:
      return null;
  }
};


export const MetadataTable: React.FC<MetadataTableProps> = ({ data }) => {
  const downloadCSV = () => {
    const successfulItems = data.filter(item => item.status === 'success');
    const headers = [
      'Original Path',
      'Media Type',
      'Collection',
      'Title',
      'Year',
      'Season',
      'Episode',
      'New Path',
    ];
    const rows = successfulItems.map(item =>
      [
        `"${(item.originalFile as any).webkitRelativePath || item.originalFile.name}"`,
        item.mediaType || '',
        `"${item.collection || ''}"`,
        `"${item.title || ''}"`,
        item.year || '',
        item.mediaType === 'TV Show' ? item.season || '' : '',
        item.mediaType === 'TV Show' ? item.episode || '' : '',
        `"${item.newProposedPath || ''}"`,
      ].join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plex_rename_metadata.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  if (data.length === 0) {
    return null;
  }

  const hasSuccessfulItems = data.some(item => item.status === 'success');

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden">
       <div className="p-4 sm:p-6 flex justify-between items-center flex-wrap gap-4">
        <div>
          <h3 className="text-xl font-bold text-white">Analysis Results</h3>
          <p className="text-sm text-gray-400 mt-1">Review the renaming suggestions and extracted data for all your files.</p>
        </div>
        {hasSuccessfulItems && (
          <button 
            onClick={downloadCSV}
            className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            <DownloadIcon className="w-5 h-5" />
            <span>Download CSV</span>
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Original Path
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Collection
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Title
              </th>
               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Year
              </th>
               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                S / E
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Generated Path
              </th>
            </tr>
          </thead>
          <tbody className="bg-gray-800/50 divide-y divide-gray-700">
            {data.map((item, index) => (
              <tr key={index} className={`hover:bg-gray-700/50 transition-colors ${item.status !== 'success' ? 'opacity-60' : ''}`}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono" title={(item.originalFile as any).webkitRelativePath || item.originalFile.name}>
                  {(item.originalFile as any).webkitRelativePath || item.originalFile.name}
                </td>
                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                   {item.mediaType === 'Movie' && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-900 text-blue-300">Movie</span>}
                   {item.mediaType === 'TV Show' && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-900 text-purple-300">TV Show</span>}
                   {item.status !== 'success' && <span className="text-gray-500">-</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  {item.collection ? (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-900 text-yellow-300">{item.collection}</span>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                  {item.title || <span className="text-gray-500">-</span>}
                </td>
                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  {item.year || <span className="text-gray-500">-</span>}
                </td>
                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">
                  {item.mediaType === 'TV Show' && item.season && item.episode
                    ? `S${String(item.season).padStart(2, '0')}E${String(item.episode).padStart(2, '0')}`
                    : <span className="text-gray-500">-</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono" title={item.newProposedPath ?? ''}>
                  {item.status === 'success' && item.newProposedPath && (
                    <span className="text-green-400">{item.newProposedPath}</span>
                  )}
                  {item.status === 'fail' && (
                    <span className="text-red-400 italic">Failed to determine</span>
                  )}
                  {item.status === 'skipped' && (
                    <span className="text-gray-400 italic">Skipped (Plex Versions folder)</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};