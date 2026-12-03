import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import QuickPrompts from './components/QuickPrompts';
import AddModelModal from './components/AddModelModal';
import { Menu, Plus, Sparkles, Cpu } from 'lucide-react';

export default function App() {
  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [threads, setThreads] = useState({});
  const [historyError, setHistoryError] = useState(null);
  const messages = threads[currentConvId] || [];
  const isStreaming = !!messages.at(-1)?.streaming;
  const loadingHistory = !!currentConvId && !threads[currentConvId];
  const [input, setInput] = useState('');
  const isLoading = loadingHistory || isStreaming;
  
  // Ollama Models
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('llama3.2:1b');
  
  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAddModelModalOpen, setIsAddModelModalOpen] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Initial Data Fetch
  useEffect(() => {
    fetchConversations();
    fetchModels();
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) {
      console.error('Error fetching conversations:', e);
    }
  };

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      if (res.ok) {
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          setModels(data.models);
          setSelectedModel(data.models[0]);
        } else if (data.default) {
          setSelectedModel(data.default);
        }
      }
    } catch (e) {
      console.error('Error fetching models:', e);
    }
  };

  const handleSelectConversation = async (convId) => {
    setCurrentConvId(convId);
    if (threads[convId]) return;
    setHistoryError(null);
    try {
      const res = await fetch(`/api/conversations/${convId}`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setThreads(prev => prev[convId] ? prev : { ...prev, [convId]: data.messages });
    } catch (e) {
      console.error('Error loading conversation:', e);
      setHistoryError(convId);
    }
  };

  const handleNewChat = () => {
    setCurrentConvId(null);
    setInput('');
  };

  const handleDeleteConversation = async (convId) => {
    try {
      const res = await fetch(`/api/conversations/${convId}`, { method: 'DELETE' });
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== convId));
        setCurrentConvId(selected => selected === convId ? null : selected);
      }
    } catch (e) {
      console.error('Error deleting conversation:', e);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const prompt = (textToSend || input).trim();
    if (!prompt || isLoading) return;

    setInput('');
    const convId = currentConvId || crypto.randomUUID();
    setCurrentConvId(convId);

    // Optimistically add user message and placeholder for assistant
    const userMsg = { id: `user-${Date.now()}`, role: 'user', content: prompt };
    const tempAssistantMsg = { id: crypto.randomUUID(), role: 'assistant', content: '', streaming: true };
    
    setThreads(prev => ({ ...prev, [convId]: [...(prev[convId] || []), userMsg, tempAssistantMsg] }));
    const updateReply = changes => setThreads(prev => ({
      ...prev,
      [convId]: prev[convId].map(m => m.id === tempAssistantMsg.id ? { ...m, ...changes } : m)
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: convId,
          message: prompt,
          model: selectedModel
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedText = '';
      let buffer = '';
      let completed = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop(); // keep remainder

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const payload = JSON.parse(line.slice(6));
            if (payload.error) throw new Error(payload.token);
            if (payload.conversation_id && !currentConvId) fetchConversations();
            if (payload.token) {
              accumulatedText += payload.token;
              updateReply({ content: accumulatedText });
            }
            if (payload.done) completed = true;
          }
        }
      }
      if (!completed) throw new Error('Stream ended before the reply was confirmed.');
    } catch (err) {
      updateReply({ content: `⚠️ ${err.message}` });
    } finally {
      updateReply({ streaming: false });
      fetchConversations();
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-950 font-sans text-slate-100">
      
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'block' : 'hidden'} md:block z-30`}>
        <Sidebar
          conversations={conversations}
          currentConvId={currentConvId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          models={models}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          onOpenAddModelModal={() => setIsAddModelModalOpen(true)}
        />
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col h-screen min-w-0 bg-dark-950 relative">
        
        {/* Top Header */}
        <header className="h-14 border-b border-dark-800/80 bg-dark-900/60 backdrop-blur-md px-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-1.5 rounded-lg text-slate-300 hover:bg-dark-800"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white tracking-wide">
                Adept <span className="text-finance-blue-light font-bold">AI</span>
              </span>
              <span className="hidden sm:inline-block text-[11px] bg-dark-800 text-slate-400 px-2.5 py-0.5 rounded-full border border-dark-700">
                Model: <span className="text-finance-green font-mono">{selectedModel}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddModelModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-850 hover:bg-dark-800 text-xs font-medium text-slate-300 border border-dark-750 transition-colors shadow-sm"
              title="Download & Add new Ollama models"
            >
              <Cpu className="w-3.5 h-3.5 text-finance-green" />
              <span>+ Add Model</span>
            </button>

            <button
              onClick={handleNewChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-finance-blue/15 hover:bg-finance-blue/25 text-xs font-medium text-finance-blue-light border border-finance-blue/30 transition-colors shadow-sm"
              title="Start a fresh chat (Ctrl + K)"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>
          </div>
        </header>

        {/* Message Feed Area */}
        <main className="flex-1 overflow-y-auto">
          {loadingHistory ? (
            <p className="p-4 text-sm text-slate-400">
              {historyError === currentConvId ? 'Could not load history. Select this chat to retry.' : 'Loading history…'}
            </p>
          ) : messages.length === 0 ? (
            <QuickPrompts onSelectPrompt={(p) => handleSendMessage(p)} />
          ) : (
            <div className="divide-y divide-dark-800/50">
              {messages.map((m, index) => (
                <ChatMessage
                  key={m.id || index}
                  message={m}
                  isStreaming={isStreaming && index === messages.length - 1}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        {/* Floating Chat Input at Bottom */}
        <footer className="w-full bg-gradient-to-t from-dark-950 via-dark-950/90 to-transparent pt-4">
          <ChatInput
            input={input}
            setInput={setInput}
            onSend={() => handleSendMessage()}
            isLoading={isLoading}
          />
        </footer>

      </div>

      {/* Add Ollama Model Modal */}
      <AddModelModal
        isOpen={isAddModelModalOpen}
        onClose={() => setIsAddModelModalOpen(false)}
        currentModels={models}
        onModelAdded={async (newModelName) => {
          await fetchModels();
          setSelectedModel(newModelName);
        }}
      />

    </div>
  );
}
