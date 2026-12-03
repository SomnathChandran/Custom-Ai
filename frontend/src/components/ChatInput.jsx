import React, { useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';

export default function ChatInput({
  input,
  setInput,
  onSend,
  isLoading
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        onSend();
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4">
      <div className="relative rounded-2xl bg-dark-900 border border-dark-700/80 shadow-2xl focus-within:border-finance-blue/70 transition-all duration-200">
        
        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
            placeholder="Message Adept AI..."
          rows={1}
          className="w-full bg-transparent text-slate-100 placeholder-slate-400 text-sm px-4 pt-3.5 pb-2 focus:outline-none resize-none max-h-44"
          disabled={isLoading}
        />

        {/* Bottom Bar: Status and Send button */}
        <div className="flex items-center justify-between px-3.5 pb-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Sparkles className="w-3 h-3 text-finance-green" />
            <span>Shift + Enter for new line • Enter to send</span>
          </div>

          <button
            type="button"
            onClick={onSend}
            disabled={isLoading || !input.trim()}
            className={`p-2 rounded-xl flex items-center justify-center transition-all ${
              !isLoading && input.trim()
                ? 'bg-gradient-to-r from-finance-blue to-finance-green text-white shadow-md shadow-finance-blue/20 hover:scale-105 active:scale-95'
                : 'bg-dark-800 text-slate-400 cursor-not-allowed'
            }`}
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-[11px] text-center text-slate-400 mt-2">
         Adept AI can make mistakes. Verify important facts and information.
      </p>
    </div>
  );
}
