import React, { useState } from 'react';
import { X, Download, Cpu, CheckCircle2, AlertCircle, Loader2, Sparkles, Layers } from 'lucide-react';

export default function AddModelModal({
  isOpen,
  onClose,
  currentModels,
  onModelAdded
}) {
  const [modelName, setModelName] = useState('');
  const [isPulling, setIsPulling] = useState(false);
  const [pullStatus, setPullStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const popularModels = [
    { name: 'llama3.2', tag: '3B', desc: 'Meta’s latest fast, highly-capable compact model', size: '2.0 GB' },
    { name: 'qwen2.5:7b', tag: '7B', desc: 'Top-tier reasoning, math, and code generation', size: '4.7 GB' },
    { name: 'mistral', tag: '7B', desc: 'Famous balanced model for general conversation', size: '4.1 GB' },
    { name: 'phi3:mini', tag: '3.8B', desc: 'Microsoft lightweight high-efficiency model', size: '2.2 GB' },
    { name: 'gemma2:2b', tag: '2B', desc: 'Google DeepMind lightweight open model', size: '1.6 GB' },
    { name: 'deepseek-coder:6.7b', tag: '6.7B', desc: 'Specialized for writing and debugging code', size: '3.8 GB' }
  ];

  const handlePullModel = async (targetName) => {
    const name = (targetName || modelName).trim();
    if (!name || isPulling) return;

    setIsPulling(true);
    setErrorMessage('');
    setSuccessMessage('');
    setPullStatus(`Starting download for ${name}...`);
    setProgress(0);

    try {
      const response = await fetch('/api/models/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6).trim());

              if (data.error) {
                setErrorMessage(data.error);
                setIsPulling(false);
                return;
              }

              if (data.status) {
                setPullStatus(data.status);
              }

              if (data.total && data.completed) {
                const pct = Math.round((data.completed / data.total) * 100);
                setProgress(pct);
                setPullStatus(`${data.status} (${pct}%)`);
              }

              if (data.status === 'success') {
                setProgress(100);
                setSuccessMessage(`Successfully added ${name}!`);
                setIsPulling(false);
                if (onModelAdded) {
                  onModelAdded(name);
                }
                return;
              }
            } catch (err) {
              console.error('Error parsing pull chunk:', err);
            }
          }
        }
      }

      // Finalize
      setSuccessMessage(`Finished adding ${name}!`);
      if (onModelAdded) onModelAdded(name);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to download model');
    } finally {
      setIsPulling(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn select-none">
      <div className="w-full max-w-2xl bg-dark-900 border border-dark-700 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-700/80 bg-dark-850">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-finance-blue/15 border border-finance-blue/30 rounded-lg text-finance-blue-light">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Add Ollama AI Models
                <span className="text-[10px] bg-finance-green/20 text-finance-green font-semibold px-2 py-0.5 rounded border border-finance-green/30">
                  100% Local & Free
                </span>
              </h2>
              <p className="text-xs text-slate-400">Download and run new open-source AI models directly on your PC</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isPulling}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Custom Model Input */}
          <div className="p-4 rounded-xl bg-dark-850 border border-dark-700">
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Download Any Model by Name:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. mistral, qwen2.5:7b, phi3, deepseek-coder"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                disabled={isPulling}
                className="flex-1 bg-dark-900 border border-dark-700 rounded-lg px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-finance-blue"
              />
              <button
                onClick={() => handlePullModel()}
                disabled={isPulling || !modelName.trim()}
                className="bg-gradient-to-r from-finance-blue to-finance-green text-white font-medium text-xs px-4 py-2 rounded-lg hover:opacity-90 transition-opacity flex items-center gap-1.5 disabled:opacity-50"
              >
                {isPulling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{isPulling ? 'Downloading...' : 'Pull Model'}</span>
              </button>
            </div>
          </div>

          {/* Progress / Status Display */}
          {(isPulling || pullStatus || errorMessage || successMessage) && (
            <div className="p-4 rounded-xl bg-dark-850 border border-dark-700/80">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
                <span className="flex items-center gap-2">
                  {isPulling && <Loader2 className="w-3.5 h-3.5 animate-spin text-finance-blue-light" />}
                  {successMessage && <CheckCircle2 className="w-3.5 h-3.5 text-finance-green" />}
                  {errorMessage && <AlertCircle className="w-3.5 h-3.5 text-rose-400" />}
                  {errorMessage || successMessage || pullStatus}
                </span>
                {progress > 0 && <span className="text-finance-green">{progress}%</span>}
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-finance-blue to-finance-green transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Popular Models Grid */}
          <div>
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-finance-green" /> Recommended Models
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {popularModels.map((m) => {
                const isInstalled = currentModels.some((cm) => cm.startsWith(m.name));
                return (
                  <div
                    key={m.name}
                    className="p-3.5 rounded-xl bg-dark-850/80 border border-dark-700/80 hover:border-dark-600 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                          {m.name}
                          <span className="text-[10px] bg-dark-700 text-slate-300 px-1.5 py-0.2 rounded font-mono">
                            {m.tag}
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">{m.size}</span>
                      </div>
                      <p className="text-xs text-slate-400 mb-3">{m.desc}</p>
                    </div>

                    <button
                      onClick={() => handlePullModel(m.name)}
                      disabled={isPulling || isInstalled}
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                        isInstalled
                          ? 'bg-finance-green/10 text-finance-green border border-finance-green/30 cursor-default'
                          : 'bg-dark-800 hover:bg-dark-700 text-slate-200 border border-dark-700 hover:text-white'
                      }`}
                    >
                      {isInstalled ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Installed</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 text-finance-blue-light" />
                          <span>Download {m.name}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-dark-700/80 bg-dark-850 flex justify-end">
          <button
            onClick={onClose}
            disabled={isPulling}
            className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}

