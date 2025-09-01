import React from 'react';
import type { RenameInfo } from '../types';

interface ResultsTableProps {
  data: RenameInfo[];
}

// FIX: Added 'skipped' to the status type and added a case to handle it.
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

export const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Original Filename
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                New Filename
              </th>
            </tr>
          </thead>
          <tbody className="bg-gray-800/50 divide-y divide-gray-700">
            {data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-700/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">
                  {item.originalFile.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                  {/* FIX: Property 'newName' does not exist on type 'RenameInfo'. Used 'newProposedPath' instead. */}
                  {item.newProposedPath ? (
                    <span className="text-green-400">{item.newProposedPath}</span>
                  ) : (
                    <span className="text-red-400 italic">Could not determine new name</span>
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