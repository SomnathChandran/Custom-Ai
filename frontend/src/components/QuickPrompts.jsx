import React from 'react';
import { Lightbulb, Code2, PenLine, BookOpen, ArrowUpRight } from 'lucide-react';

export default function QuickPrompts({ onSelectPrompt }) {
  const prompts = [
    {
      title: "Brainstorm Creative Ideas",
      desc: "Generate names, product strategies, or unique concepts for your next project.",
      prompt: "Give me 5 creative and unique ideas for a modern web application, including key features and target audience.",
      icon: Lightbulb,
      color: "from-amber-500/20 to-yellow-600/10 text-amber-300 border-amber-500/30"
    },
    {
      title: "Write & Debug Code",
      desc: "Get clean code snippets, bug fixes, refactoring tips, or architecture advice.",
      prompt: "Write a complete Python script that connects to an API, handles errors gracefully, and saves results to a JSON file.",
      icon: Code2,
      color: "from-blue-500/20 to-finance-blue/10 text-finance-blue-light border-blue-500/30"
    },
    {
      title: "Draft & Polish Content",
      desc: "Compose emails, essays, summaries, or revise text for tone and clarity.",
      prompt: "Draft a polite, professional email requesting a project status update and scheduling a brief review meeting.",
      icon: PenLine,
      color: "from-emerald-500/20 to-finance-green/10 text-finance-green border-emerald-500/30"
    },
    {
      title: "Explain Complex Concepts",
      desc: "Break down technical subjects, scientific ideas, or frameworks simply.",
      prompt: "Explain how Large Language Models (LLMs) work under the hood in simple terms, using an intuitive analogy.",
      icon: BookOpen,
      color: "from-indigo-500/20 to-purple-600/10 text-indigo-300 border-indigo-500/30"
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 select-none">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-gradient-to-tr from-finance-blue/20 to-finance-green/20 border border-dark-700 mb-4 shadow-xl">
          <span className="text-3xl">✨</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight">
          How can I help you today?
        </h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Ask any question, write code, brainstorm ideas, or choose one of the suggestions below to get started:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {prompts.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectPrompt(item.prompt)}
              className={`p-4 rounded-xl bg-dark-900 hover:bg-dark-850 border text-left transition-all duration-200 group hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between ${item.color}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-dark-800 border border-dark-700/60">
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
