import React, { useState } from 'react';
import { ChevronDownIcon, ChevronRightIcon, DownloadIcon } from './icons';

interface WorkflowResponseProps {
  explanation: string;
  thinking?: string;
  workflow: string;
  timestamp: string;
}

export const WorkflowResponse: React.FC<WorkflowResponseProps> = ({
  explanation,
  thinking,
  workflow,
  timestamp,
}) => {
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isJsonOpen, setIsJsonOpen] = useState(false);

  const downloadJson = () => {
    const blob = new Blob([workflow], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      {/* Timestamp */}
      <div className="text-sm text-gray-500 mb-4">
        {new Date(timestamp).toLocaleString()}
      </div>

      {/* Main Explanation */}
      <div className="prose max-w-none mb-6">
        {explanation.split('\n').map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      {/* Thinking Section */}
      {thinking && (
        <div className="mb-6">
          <button
            onClick={() => setIsThinkingOpen(!isThinkingOpen)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            {isThinkingOpen ? (
              <ChevronDownIcon className="h-5 w-5" />
            ) : (
              <ChevronRightIcon className="h-5 w-5" />
            )}
            <span className="ml-2 font-medium">Thinking Process</span>
          </button>
          {isThinkingOpen && (
            <div className="mt-4 pl-6 border-l-2 border-blue-200 prose max-w-none">
              {thinking.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* JSON Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setIsJsonOpen(!isJsonOpen)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            {isJsonOpen ? (
              <ChevronDownIcon className="h-5 w-5" />
            ) : (
              <ChevronRightIcon className="h-5 w-5" />
            )}
            <span className="ml-2 font-medium">Generated Workflow JSON</span>
          </button>
          <button
            onClick={downloadJson}
            className="flex items-center px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
          >
            <DownloadIcon className="h-4 w-4 mr-2" />
            Download JSON
          </button>
        </div>
        {isJsonOpen && (
          <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
            {workflow}
          </pre>
        )}
      </div>
    </div>
  );
};