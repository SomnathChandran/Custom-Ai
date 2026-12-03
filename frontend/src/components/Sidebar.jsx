import React from 'react';
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Bot, 
  Cpu, 
  Sparkles 
} from 'lucide-react';

export default function Sidebar({
  conversations,
  currentConvId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  models,
  selectedModel,
  onSelectModel,
  onOpenAddModelModal
}) {
  return (
    <aside className="w-72 bg-dark-900 border-r border-dark-700/80 flex flex-col h-screen select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-dark-700/60 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-finance-blue to-finance-green flex items-center justify-center shadow-lg shadow-finance-blue/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-base tracking-wide flex items-center gap-1.5">
              Adept <span className="text-[10px] bg-finance-green/20 text-finance-green font-semibold px-1.5 py-0.5 rounded border border-finance-green/30">AI</span>
            </h1>
            <p className="text-xs text-slate-400">Steel Detailing Assistant</p>
          </div>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-finance-blue to-finance-blue-hover text-white font-medium text-sm shadow-md hover:shadow-finance-blue/30 transition-all duration-150 group"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            New Chat
          </span>
          <span className="text-xs text-blue-200 bg-white/10 px-1.5 py-0.5 rounded">Ctrl + K</span>
        </button>
      </div>

      {/* Conversation History List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Recent Chats
        </div>

        {conversations.length === 0 ? (
          <div className="text-center py-10 px-4 text-xs text-slate-400">
            No chats yet. Start a conversation below!
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === currentConvId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-finance-blue/15 text-white border border-finance-blue/40 font-medium'
                    : 'text-slate-300 hover:bg-dark-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-finance-blue' : 'text-slate-400'}`} />
                  <span className="truncate">{conv.title}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                  title="Delete Chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Model Selector */}
      <div className="p-3 border-t border-dark-700/80 bg-dark-950/60">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-finance-blue-light" /> Ollama Model:
          </span>
          <button
            onClick={onOpenAddModelModal}
            className="text-[11px] text-finance-green hover:underline flex items-center gap-1 font-medium transition-colors"
            title="Download new models from Ollama"
          >
            <Plus className="w-3 h-3" /> Add Model
          </button>
        </div>
        <select
          value={selectedModel}
          onChange={(e) => onSelectModel(e.target.value)}
          className="w-full bg-dark-800 border border-dark-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-finance-blue transition-colors cursor-pointer"
        >
          {models.length > 0 ? (
            models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))
          ) : (
            <option value="llama3.2:1b">llama3.2:1b (Default)</option>
          )}
        </select>
      </div>
    </aside>
  );
}
