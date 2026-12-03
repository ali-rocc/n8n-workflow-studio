import { Bot, Copy, Check } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { useState } from 'react';

export interface ChatMessage {
  id: string;
  session_id: string;
  user_id: string;
  message_type: 'user' | 'assistant';
  content: string;
  workflow_json?: any;
  created_at: string;
}

interface MessageProps {
  message: ChatMessage;
}

export const AssistantMessage: React.FC<MessageProps> = ({ message }) => {
  const [showCopied, setShowCopied] = useState(false);

  // Extract only the "Extracted Content" section from log format
  const extractContent = (content: string): string => {
    // Look for the pattern: --- Extracted Content ---\n...\n=== End Log ===
    const contentMatch = content.match(/--- Extracted Content ---\n([\s\S]*?)\n=== End Log ===/);
    if (contentMatch && contentMatch[1]) {
      return contentMatch[1].trim();
    }
    // Fallback: return the full content if pattern not found
    return content;
  };

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(displayContent);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  const displayContent = extractContent(message.content);

  return (
    <div className="flex items-start gap-3 max-w-5xl animate-fade-in">
      {/* AI Avatar */}
      <div className="flex-shrink-0 mt-1">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
          <Bot className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Message Bubble */}
      <div className="flex-1 min-w-0">
        {/* Header with timestamp and copy button */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">AI Assistant</span>
            <span className="text-xs text-gray-500">
              {new Date(message.created_at).toLocaleTimeString()}
            </span>
          </div>
          <button
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            title="Copy entire message"
          >
            {showCopied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy All</span>
              </>
            )}
          </button>
        </div>

        {/* Message Content Bubble */}
        <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="p-6">
            <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        className="prose prose-sm max-w-none"
        components={{
          // Style code blocks with copy/download functionality
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : undefined;
            const codeString = String(children).replace(/\n$/, '');
            
            // Always treat as inline if:
            // 1. Explicitly marked as inline
            // 2. No language specified AND content is short (< 50 chars) and no newlines
            const isInlineCode = inline || (!language && codeString.length < 50 && !codeString.includes('\n'));
            
            return isInlineCode ? (
              <code className="bg-gray-200 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800" {...props}>
                {children}
              </code>
            ) : (
              <CodeBlock code={codeString} language={language} inline={false} />
            );
          },
          // Style headings with better spacing and colors
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold mb-4 mt-6 text-gray-900 border-b border-gray-200 pb-2">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-bold mb-3 mt-5 text-gray-800">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold mb-2 mt-4 text-gray-800">
              {children}
            </h3>
          ),
          // Style lists with better spacing
          ul: ({ children }) => (
            <ul className="list-disc pl-6 my-3 space-y-2 text-gray-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-6 my-3 space-y-2 text-gray-700">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed">
              {children}
            </li>
          ),
          // Style links
          a: ({ children, href }) => (
            <a 
              href={href} 
              className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          // Style paragraphs
          p: ({ children }) => (
            <p className="mb-4 leading-relaxed text-gray-700">
              {children}
            </p>
          ),
          // Style strong/bold
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">
              {children}
            </strong>
          ),
          // Style blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500 pl-4 my-4 italic text-gray-600">
              {children}
            </blockquote>
          ),
          // Style horizontal rules
          hr: () => <hr className="my-6 border-gray-300" />,
        }}
      >
        {displayContent}
      </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export const UserMessage: React.FC<MessageProps> = ({ message }) => {
  return (
    <div className="flex items-start gap-3 max-w-3xl ml-auto animate-fade-in">
      {/* Message Bubble */}
      <div className="flex-1 min-w-0">
        {/* Header with timestamp */}
        <div className="flex items-center justify-end gap-2 mb-2">
          <span className="text-xs text-gray-500">
            {new Date(message.created_at).toLocaleTimeString()}
          </span>
          <span className="text-sm font-semibold text-gray-900">You</span>
        </div>

        {/* Message Content Bubble */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl rounded-tr-sm shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="p-4">
            <div className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
          </div>
        </div>
      </div>

      {/* User Avatar */}
      <div className="flex-shrink-0 mt-1">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center shadow-md text-white font-semibold text-sm">
          You
        </div>
      </div>
    </div>
  );
};