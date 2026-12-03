'use client';

import { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  inline?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language, inline }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isJSON = language === 'json' || code.trim().startsWith('{');
  const isWorkflowJSON = isJSON && (code.includes('"nodes"') || code.includes('"connections"'));

  if (inline) {
    return (
      <code className="bg-gray-200 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800">
        {code}
      </code>
    );
  }

  // Special styling for n8n workflow JSON
  if (isWorkflowJSON) {
    return (
      <div className="relative group my-6">
        {/* Special workflow badge */}
        <div className="absolute -top-3 left-4 z-10">
          <div className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-1.5 rounded-full shadow-lg">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-semibold">n8n Workflow - Ready to Import</span>
          </div>
        </div>

        {/* Main container with special border */}
        <div className="border-2 border-blue-500 rounded-lg shadow-xl overflow-hidden bg-gradient-to-br from-blue-50 to-white p-1">
          <div className="bg-white rounded-md overflow-hidden">
            {/* Header with gradient background */}
            <div className="flex items-center justify-between bg-gradient-to-r from-gray-700 to-gray-800 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-sm font-semibold text-white">
                  workflow.json
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-all shadow-sm hover:shadow-md"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-all shadow-sm hover:shadow-md"
                  title="Download as workflow.json"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            {/* Code content with enhanced styling */}
            <pre className="bg-gray-900 text-gray-100 p-6 overflow-x-auto max-h-[600px]">
              <code className="font-mono text-sm leading-relaxed">
                {formatJSON(code)}
              </code>
            </pre>
          </div>
        </div>

        {/* Helper text */}
        <div className="mt-3 px-2 text-sm text-gray-600 flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span>
            Download this file and import it into n8n via <strong>Workflows → Import from File</strong>
          </span>
        </div>
      </div>
    );
  }

  // Regular code block styling
  return (
    <div className="relative group my-4">
      {/* Header with language badge and buttons */}
      <div className="flex items-center justify-between bg-gray-700 px-4 py-2 rounded-t-lg">
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wide">
          {language || 'code'}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-300 hover:text-white hover:bg-gray-600 rounded transition-colors"
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      <pre className="bg-gray-800 text-gray-100 p-4 rounded-b-lg overflow-x-auto max-h-96">
        <code className="font-mono text-sm leading-relaxed">
          {code}
        </code>
      </pre>
    </div>
  );
};

// Helper to format JSON with proper indentation and syntax highlighting
const formatJSON = (jsonString: string): JSX.Element => {
  try {
    const parsed = JSON.parse(jsonString);
    const formatted = JSON.stringify(parsed, null, 2);
    
    // Simple syntax highlighting
    const highlighted = formatted
      .split('\n')
      .map((line, i) => {
        // Highlight keys
        const keyHighlighted = line.replace(
          /"([^"]+)":/g,
          '<span class="text-blue-400">"$1"</span>:'
        );
        
        // Highlight string values
        const stringHighlighted = keyHighlighted.replace(
          /: "([^"]*)"/g,
          ': <span class="text-green-400">"$1"</span>'
        );
        
        // Highlight numbers
        const numberHighlighted = stringHighlighted.replace(
          /: (\d+)/g,
          ': <span class="text-yellow-400">$1</span>'
        );
        
        // Highlight booleans and null
        const boolHighlighted = numberHighlighted
          .replace(/: true/g, ': <span class="text-purple-400">true</span>')
          .replace(/: false/g, ': <span class="text-purple-400">false</span>')
          .replace(/: null/g, ': <span class="text-purple-400">null</span>');
        
        return (
          <span key={i}>
            <span dangerouslySetInnerHTML={{ __html: boolHighlighted }} />
            {i < formatted.split('\n').length - 1 && '\n'}
          </span>
        );
      });
    
    return <>{highlighted}</>;
  } catch (e) {
    // If parsing fails, return the original string
    return <>{jsonString}</>;
  }
};
