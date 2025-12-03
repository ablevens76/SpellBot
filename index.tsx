import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { sendMessageToGemini, calculateTotalTokens } from "./services/geminiService";
import { AppState, ChatMessage, DEFAULT_SPELLS, Spell, SPHERE_COLORS, MAX_CONTEXT_TOKENS } from "./types";
import { ManaBar } from "./components/ManaBar";

const App = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "intro",
      role: "model",
      text: "Greetings, Traveler. The archives are open. How may I assist your quest today?",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [spells, setSpells] = useState<Spell[]>(DEFAULT_SPELLS);
  
  // Tools Config
  const [tools, setTools] = useState({
    googleSearch: false,
    codeExecution: false,
  });

  // Spell Creator Modal State
  const [isSpellModalOpen, setIsSpellModalOpen] = useState(false);
  const [newSpell, setNewSpell] = useState<Partial<Spell>>({ label: "", prompt: "", colorClass: SPHERE_COLORS[0].class });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const totalTokens = calculateTotalTokens(messages, input);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(messages, input, tools);
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: responseText,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: "Fizzle... The spell failed. (API Error)",
        timestamp: Date.now(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSpellClick = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const toggleTool = (tool: keyof typeof tools) => {
    setTools(prev => ({ ...prev, [tool]: !prev[tool] }));
  };

  const saveNewSpell = () => {
    if (!newSpell.label || !newSpell.prompt) return;
    const spell: Spell = {
      id: Date.now().toString(),
      label: newSpell.label,
      prompt: newSpell.prompt,
      colorClass: newSpell.colorClass || SPHERE_COLORS[0].class
    };
    setSpells([...spells, spell]);
    setIsSpellModalOpen(false);
    setNewSpell({ label: "", prompt: "", colorClass: SPHERE_COLORS[0].class });
  };

  return (
    <div className="flex flex-col h-full relative font-sans text-slate-200">
      
      {/* Header */}
      <header className="flex-none p-4 text-center border-b border-white/5 bg-slate-950/50 backdrop-blur-sm z-10">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500 fantasy-font drop-shadow-sm">
          Spell Bot
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">Arcane Intelligence Interface</p>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth pb-48">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-4 shadow-lg ${
                msg.role === "user"
                  ? "bg-gradient-to-br from-indigo-900/80 to-blue-900/80 border border-blue-500/20 text-blue-50 rounded-br-none"
                  : msg.isError 
                    ? "bg-red-900/50 border border-red-500/30 text-red-100"
                    : "glass-panel text-slate-200 rounded-bl-none"
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="glass-panel rounded-2xl p-4 flex items-center space-x-2">
              <span className="material-symbols-outlined animate-spin text-amber-400">autorenew</span>
              <span className="text-sm text-slate-400 italic">Conjuring response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* HUD / Control Deck */}
      <div className="flex-none hud-border p-4 pb-6 absolute bottom-0 w-full z-20 flex flex-col gap-3">
        
        {/* Row 1: Mana Bar */}
        <ManaBar current={totalTokens} />

        {/* Row 2: Tools & Spells */}
        <div className="flex items-center justify-between gap-4">
          
          {/* Left: Tools Pouch */}
          <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-xl border border-white/5">
            <span className="text-xs font-bold text-slate-500 uppercase px-1 fantasy-font">Tools</span>
            
            <button
              onClick={() => toggleTool('googleSearch')}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all border ${
                tools.googleSearch 
                  ? "bg-cyan-900/40 border-cyan-400 text-cyan-300 tool-active" 
                  : "bg-slate-800 border-slate-700 text-slate-500 hover:bg-slate-700"
              }`}
              title="Oracle Sight (Google Search)"
            >
              <span className="material-symbols-outlined">public</span>
            </button>
            
            <button
              onClick={() => toggleTool('codeExecution')}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all border ${
                tools.codeExecution 
                  ? "bg-emerald-900/40 border-emerald-400 text-emerald-300 tool-active" 
                  : "bg-slate-800 border-slate-700 text-slate-500 hover:bg-slate-700"
              }`}
              title="Scroll of Logic (Code Execution)"
            >
              <span className="material-symbols-outlined">terminal</span>
            </button>
          </div>

          {/* Right: Spell Spheres Dock */}
          <div className="flex items-center gap-3 overflow-x-auto px-2 py-1 scrollbar-hide">
            {spells.map((spell) => (
              <div key={spell.id} className="group relative flex flex-col items-center">
                <button
                  onClick={() => handleSpellClick(spell.prompt)}
                  className={`w-12 h-12 rounded-full shadow-lg cursor-pointer transform transition-transform hover:scale-110 sphere-float border border-white/20 ${spell.colorClass}`}
                >
                   {/* Inner shine */}
                   <div className="absolute top-1 left-2 w-4 h-4 bg-white/30 rounded-full blur-[2px]"></div>
                </button>
                {/* Tooltip */}
                <span className="absolute -top-8 bg-slate-900 text-xs px-2 py-1 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                  {spell.label}
                </span>
              </div>
            ))}

            {/* Add Spell Button */}
            <button
              onClick={() => setIsSpellModalOpen(true)}
              className="w-10 h-10 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500 hover:text-amber-400 hover:border-amber-400 transition-colors ml-1"
              title="Scribe new Spell"
            >
              <span className="material-symbols-outlined text-lg">add</span>
            </button>
          </div>
        </div>

        {/* Row 3: Input Field */}
        <div className="relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your chat here..."
            className="w-full bg-slate-900/80 text-white rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-amber-500/50 border border-slate-700 resize-none h-16 shadow-inner"
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="absolute right-3 top-3 p-2 text-amber-500 hover:text-amber-300 disabled:opacity-30 disabled:hover:text-amber-500 transition-colors"
          >
            <span className="material-symbols-outlined text-3xl">send</span>
          </button>
        </div>
      </div>

      {/* Spell Creator Modal */}
      {isSpellModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
            <h2 className="text-2xl font-bold text-amber-400 fantasy-font mb-4 text-center">Scribe New Spell</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase text-slate-400 mb-1">Spell Name</label>
                <input 
                  type="text" 
                  value={newSpell.label}
                  onChange={e => setNewSpell({...newSpell, label: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:border-amber-500 outline-none"
                  placeholder="e.g. Angry Dwarf"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-slate-400 mb-1">Incantation (Prompt)</label>
                <textarea 
                  value={newSpell.prompt}
                  onChange={e => setNewSpell({...newSpell, prompt: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:border-amber-500 outline-none h-24 resize-none"
                  placeholder="The text that will appear in the chat bar..."
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-slate-400 mb-2">Essence Color</label>
                <div className="flex flex-wrap gap-3">
                  {SPHERE_COLORS.map((color) => (
                    <button
                      key={color.label}
                      onClick={() => setNewSpell({...newSpell, colorClass: color.class})}
                      className={`w-8 h-8 rounded-full ${color.class} ${newSpell.colorClass === color.class ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setIsSpellModalOpen(false)}
                  className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveNewSpell}
                  disabled={!newSpell.label || !newSpell.prompt}
                  className="flex-1 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-yellow-600 text-white font-bold hover:shadow-lg disabled:opacity-50 transition-all"
                >
                  Enchant
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

const container = document.getElementById("root");
const root = createRoot(container!);
root.render(<App />);