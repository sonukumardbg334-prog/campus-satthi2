import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { askCampusAssistant, campusStore } from '../../lib/store';
import type { CampusAssistantMessage } from '../../types';

const QUICK_PROMPTS = [
  'Complaint status',
  'Mess & hostel timings',
  'Attendance rules (75%)',
  'Escalation steps',
];

export const CampusAssistantWidget: React.FC = () => {
  const { user, institution, role } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<CampusAssistantMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const instId = institution?.id || user?.institution_id || 'inst-1';

  // Reset welcome message when user or institution changes
  useEffect(() => {
    if (!user) return;
    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: `Hi ${user.full_name.split(' ')[0]}! I'm CampusSaathi AI (${role.replace('_', ' ')} mode • ${
          institution?.name || user.institution_name || 'Campus Portal'
        }). Ask me about grievances, mess timings, attendance rules, or escalation steps.`,
        timestamp: new Date().toISOString(),
        mode: 'local',
      },
    ]);
  }, [user?.id, instId, role, institution?.name, user?.institution_name]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!user) return null;

  const sendQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || isThinking) return;

    const userMsg: CampusAssistantMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const reply = await askCampusAssistant({
        query: trimmed,
        user,
        institution,
        complaints: campusStore.getComplaints(instId),
        attendance: campusStore.getAttendance(),
        messMenus: campusStore.getMessMenus(),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          timestamp: new Date().toISOString(),
          mode: reply.mode,
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Campus AI Assistant"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 to-teal-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-teal-300" />
              </div>
              <div>
                <h3 className="text-xs font-bold flex items-center gap-1">
                  Campus AI Assistant <Sparkles className="w-3 h-3 text-amber-300" />
                </h3>
                <p className="text-[10px] text-slate-300 truncate max-w-[200px]">
                  {role.replace('_', ' ')} • {institution?.code || instId}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-200 transition"
              aria-label="Close Campus AI Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="p-3.5 space-y-3 overflow-y-auto flex-1 min-h-[220px] max-h-[340px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-brand text-white rounded-br-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm border border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.sender === 'assistant' && m.mode && (
                    <span className="block text-[9px] mt-1 opacity-60 uppercase tracking-wider">
                      {m.mode === 'ai' ? 'Gemini AI' : 'Campus Local Engine'}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 animate-pulse">
                  Checking campus records...
                </div>
              </div>
            )}
          </div>

          {/* Quick-Prompt Chips */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-slate-50/70 dark:bg-slate-950/50">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void sendQuery(chip)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-teal-brand text-slate-700 dark:text-slate-200 transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuery(input);
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about grievances, mess, attendance..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-brand/30"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="p-2 rounded-xl bg-teal-brand text-white hover:opacity-90 disabled:opacity-40 transition"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-slate-900 to-teal-700 text-white text-xs font-bold shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all border border-white/20"
        aria-label="Toggle Campus AI Assistant"
      >
        <MessageSquare className="w-4 h-4 text-teal-300" />
        <span>Campus AI</span>
      </button>
    </div>
  );
};
