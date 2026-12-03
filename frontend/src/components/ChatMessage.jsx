import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, Copy, Check, Sparkles } from 'lucide-react';

export default function ChatMessage({ message, isStreaming = false }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`py-5 px-4 md:px-8 flex gap-4 transition-colors ${
        isUser
          ? 'bg-dark-900/40 border-b border-dark-800/40'
          : 'bg-dark-950/70 border-b border-dark-800/60'
      }`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="w-8 h-8 rounded-lg bg-finance-blue text-white flex items-center justify-center shadow-md shadow-finance-blue/30">
            <User className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finance-green to-emerald-400 text-white flex items-center justify-center shadow-md shadow-finance-green/30">
            <Bot className="w-4 h-4 text-dark-950" />
          </div>
        )}
      </div>

      {/* Message Body */}
      <div className="flex-1 max-w-4xl min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            {isUser ? 'You' : 'Adept AI'}
            {!isUser && (
              <span className="text-[10px] text-finance-green bg-finance-green/10 border border-finance-green/30 px-1.5 py-0.2 rounded font-mono">
                Assistant
              </span>
            )}
          </span>

          {!isUser && !isStreaming && message.content && (
            <button
              onClick={copyToClipboard}
              className="text-xs text-slate-400 hover:text-white p-1 rounded hover:bg-dark-800 transition-colors flex items-center gap-1"
              title="Copy message"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-finance-green" />
                  <span className="text-finance-green text-[11px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Content */}
        <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed overflow-x-auto">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ node, ...props }) => (
                <div className="overflow-x-auto my-3 rounded-lg border border-dark-700 bg-dark-900/60">
                  <table className="min-w-full divide-y divide-dark-700 text-xs" {...props} />
                </div>
              ),
              thead: ({ node, ...props }) => (
                <thead className="bg-dark-800/90 text-finance-green font-semibold" {...props} />
              ),
              th: ({ node, ...props }) => (
                <th className="px-3 py-2 text-left tracking-wider" {...props} />
              ),
              td: ({ node, ...props }) => (
                <td className="px-3 py-2 border-t border-dark-800/80 text-slate-200" {...props} />
              ),
              strong: ({ node, ...props }) => (
                <strong className="text-white font-semibold" {...props} />
              ),
              code: ({ inline, ...props }) =>
                inline ? (
                  <code className="bg-dark-800 text-finance-green-light px-1.5 py-0.5 rounded text-xs" {...props} />
                ) : (
                  <code className="block bg-dark-900 border border-dark-700 p-3 rounded-lg text-xs text-slate-200 my-2 overflow-x-auto" {...props} />
                ),
              ul: ({ node, ...props }) => (
                <ul className="list-disc pl-5 my-2 space-y-1 text-slate-300" {...props} />
              ),
              ol: ({ node, ...props }) => (
                <ol className="list-decimal pl-5 my-2 space-y-1 text-slate-300" {...props} />
              ),
              h1: ({ node, ...props }) => (
                <h1 className="text-base font-bold text-white mt-4 mb-2 flex items-center gap-1.5 border-b border-dark-700 pb-1" {...props} />
              ),
              h2: ({ node, ...props }) => (
                <h2 className="text-sm font-bold text-finance-blue-light mt-3 mb-1.5" {...props} />
              ),
              h3: ({ node, ...props }) => (
                <h3 className="text-xs font-semibold text-finance-green mt-2 mb-1" {...props} />
              ),
              p: ({ node, ...props }) => <p className="my-1.5 whitespace-pre-wrap" {...props} />,
            }}
          >
            {message.content}
          </ReactMarkdown>

          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-finance-green animate-pulse rounded-sm align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}
