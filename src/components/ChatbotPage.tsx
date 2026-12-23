import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  History,
  MessageSquare,
  PanelLeft,
  Plus,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { sendChatMessage } from '../api/smartFaqApi';
import type { ChatMessage, ChatSession, FaqCategory, FaqItem } from '../types/faq';

interface ChatbotPageProps {
  faqs: FaqItem[];
  categories: FaqCategory[];
  defaultThreshold: number;
  initialQuestion: string | null;
  onConsumeInitialQuestion: () => void;
}

const STORAGE_KEY = 'smartfaq_chat_sessions_v1';
const MAX_STORED_SESSIONS = 15;
const MAX_QUESTION_LENGTH = 500;

const SUGGESTED_QUESTIONS_BY_CATEGORY: Array<{ category: string; questions: string[] }> = [
  {
    category: 'Admissions & Courses',
    questions: [
      'How can I apply for admission?',
      'What are the eligibility criteria?',
      'What documents are required?',
      'What courses are offered?',
    ],
  },
  {
    category: 'Fees & Scholarships',
    questions: [
      'What is the annual tuition fee?',
      'Can I pay fees in installments?',
      'What scholarships are available?',
      'What GPA renews a scholarship?',
    ],
  },
  {
    category: 'Exams & Placements',
    questions: [
      'What is the minimum attendance for exams?',
      'How is the grading system structured?',
      'How is the placement record?',
      'What is the average salary package?',
    ],
  },
  {
    category: 'Campus & Online',
    questions: [
      'What are the regular college timings?',
      'What are the central library hours?',
      'Are recorded online lectures available?',
      'What is the campus address and phone?',
    ],
  },
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'bot',
    text: "Welcome to SmartFAQ for Greenfield Institute of Technology & Sciences. Ask me anything about admissions, courses, fees, scholarships, examinations, faculty, placements, timings, online classes, or contact details.",
    timestamp: new Date().toISOString(),
  };
}

function loadStoredSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatSession =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.updatedAt === 'string' &&
        Array.isArray(item.messages)
    );
  } catch {
    return [];
  }
}

function saveSessions(sessions: ChatSession[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sessions.slice(0, MAX_STORED_SESSIONS))
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function ChatbotPage({
  faqs,
  defaultThreshold,
  initialQuestion,
  onConsumeInitialQuestion,
}: ChatbotPageProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadStoredSessions());
  const [activeSessionId, setActiveSessionId] = useState<string>(() => `session-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [threshold, setThreshold] = useState<number>(defaultThreshold);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'prompts' | 'history'>('prompts');
  const [expandedDebugIds, setExpandedDebugIds] = useState<Record<string, boolean>>({});
  const [confirmClearChat, setConfirmClearChat] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const hasConsumedInitialRef = useRef<string | null>(null);

  useEffect(() => {
    setThreshold(defaultThreshold);
  }, [defaultThreshold]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  const persistActiveSession = (nextMessages: ChatMessage[], sessionId: string) => {
    const firstUserMessage = nextMessages.find((msg) => msg.role === 'user');
    if (!firstUserMessage) return;

    const title =
      firstUserMessage.text.length > 42
        ? `${firstUserMessage.text.slice(0, 42).trim()}...`
        : firstUserMessage.text;

    const updatedSession: ChatSession = {
      id: sessionId,
      title,
      updatedAt: new Date().toISOString(),
      messages: nextMessages,
    };

    setSessions((prev) => {
      const next = [updatedSession, ...prev.filter((item) => item.id !== sessionId)].slice(
        0,
        MAX_STORED_SESSIONS
      );
      saveSessions(next);
      return next;
    });
  };

  const handleSend = async (rawQuestion?: string) => {
    const text = (rawQuestion ?? inputValue).trim();
    if (!text || isSending) return;
    if (text.length > MAX_QUESTION_LENGTH) return;

    setConfirmClearChat(false);
    setSidebarOpen(false);
    if (rawQuestion === undefined) {
      setInputValue('');
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const sessionIdSnapshot = activeSessionId;
    const optimisticMessages = [...messages, userMsg];
    setMessages(optimisticMessages);
    setIsSending(true);

    try {
      const response = await sendChatMessage(text, threshold);

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'bot',
        text: response.answer,
        timestamp: response.timestamp || new Date().toISOString(),
        match: response,
      };

      const nextMessages = [...optimisticMessages, botMsg];
      setMessages(nextMessages);
      persistActiveSession(nextMessages, sessionIdSnapshot);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach the SmartFAQ backend service. Please try again.';

      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'bot',
        text: message,
        timestamp: new Date().toISOString(),
        isError: true,
        retryQuestion: text,
      };
      setMessages([...optimisticMessages, errorMsg]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  // Auto-send question passed from the Home page
  useEffect(() => {
    if (initialQuestion && hasConsumedInitialRef.current !== initialQuestion) {
      hasConsumedInitialRef.current = initialQuestion;
      const timer = window.setTimeout(() => {
        void handleSend(initialQuestion);
        onConsumeInitialQuestion();
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleStartNewChat = () => {
    setActiveSessionId(`session-${Date.now()}`);
    setMessages([createWelcomeMessage()]);
    setExpandedDebugIds({});
    setConfirmClearChat(false);
    setSidebarOpen(false);
    inputRef.current?.focus();
  };

  const handleLoadSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setMessages(session.messages);
    setExpandedDebugIds({});
    setConfirmClearChat(false);
    setSidebarOpen(false);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const next = prev.filter((item) => item.id !== sessionId);
      saveSessions(next);
      return next;
    });
    if (sessionId === activeSessionId) {
      handleStartNewChat();
    }
  };

  const handleClearAllHistory = () => {
    setSessions([]);
    saveSessions([]);
    setConfirmClearHistory(false);
  };

  const toggleDebug = (msgId: string) => {
    setExpandedDebugIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');
  const charCount = inputValue.length;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F6FAF7]">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[#D8E6DC] px-4 py-3.5">
        <button
          type="button"
          onClick={handleStartNewChat}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#113D2C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B261B]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Chat
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="ml-2 inline-flex lg:hidden cursor-pointer h-8 w-8 items-center justify-center rounded-lg border border-[#D8E6DC] bg-white text-[#10261D]"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Segmented Control: Suggested Prompts vs History */}
      <div className="px-4 pt-3.5">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EAF3EC] p-1">
          <button
            type="button"
            onClick={() => setSidebarTab('prompts')}
            className={`cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              sidebarTab === 'prompts'
                ? 'bg-white text-[#10261D] shadow-xs'
                : 'text-[#3C5649] hover:text-[#10261D]'
            }`}
          >
            Suggested
          </button>
          <button
            type="button"
            onClick={() => setSidebarTab('history')}
            className={`cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              sidebarTab === 'history'
                ? 'bg-white text-[#10261D] shadow-xs'
                : 'text-[#3C5649] hover:text-[#10261D]'
            }`}
          >
            History ({sessions.length})
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {sidebarTab === 'prompts' ? (
          <div className="space-y-5">
            {SUGGESTED_QUESTIONS_BY_CATEGORY.map((group) => (
              <div key={group.category}>
                <h3 className="text-xs font-semibold text-[#5A7366]">{group.category}</h3>
                <div className="mt-2 space-y-1.5">
                  {group.questions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void handleSend(question)}
                      disabled={isSending}
                      className="w-full cursor-pointer rounded-lg border border-[#D8E6DC] bg-white px-3 py-2 text-left text-xs font-medium leading-snug text-[#10261D] transition-colors hover:border-[#236B4F] hover:bg-[#EAF3EC] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D8E6DC] bg-white/60 px-4 py-10 text-center">
            <History className="h-5 w-5 text-[#5A7366]" />
            <p className="mt-2 text-xs font-medium text-[#10261D]">No saved conversations yet</p>
            <p className="mt-1 text-xs text-[#5A7366]">
              Your chats are automatically saved locally in this browser.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  className={`group flex items-start justify-between gap-2 rounded-lg border p-2.5 transition-colors ${
                    isActive
                      ? 'border-[#236B4F] bg-white'
                      : 'border-[#D8E6DC] bg-white/80 hover:border-[#BBD3C2] hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadSession(session)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <p className="truncate text-xs font-semibold text-[#10261D]">{session.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#5A7366] tabular-nums">
                      {formatShortDate(session.updatedAt)} ·{' '}
                      {session.messages.filter((m) => m.role === 'user').length} asked
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(session.id)}
                    className="cursor-pointer rounded p-1 text-[#5A7366] opacity-70 transition-colors hover:bg-[#EAF3EC] hover:text-red-700 hover:opacity-100"
                    aria-label={`Delete conversation ${session.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}

            <div className="pt-2">
              {confirmClearHistory ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs">
                  <span className="font-medium text-red-700">Clear all?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleClearAllHistory}
                      className="cursor-pointer rounded bg-red-700 px-2 py-1 font-medium text-white hover:bg-red-800"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="cursor-pointer rounded border border-[#D8E6DC] px-2 py-1 text-[#3C5649] hover:bg-[#F6FAF7]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="w-full cursor-pointer rounded-lg border border-[#D8E6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#3C5649] transition-colors hover:text-red-700"
                >
                  Clear Saved History
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Configurable Cosine Similarity Threshold */}
      <div className="border-t border-[#D8E6DC] bg-white px-4 py-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#10261D]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#236B4F]" />
            Similarity Threshold
          </span>
          <span className="font-mono font-semibold text-[#113D2C] tabular-nums">
            {threshold.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min="0.10"
          max="0.65"
          step="0.01"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          aria-label="Cosine similarity threshold"
          className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#D8E6DC] accent-[#113D2C]"
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#5A7366]">
          <span>Broader (0.10)</span>
          <button
            type="button"
            onClick={() => setThreshold(defaultThreshold)}
            className="cursor-pointer font-medium text-[#236B4F] hover:underline"
          >
            Reset ({defaultThreshold.toFixed(2)})
          </button>
          <span>Strict (0.65)</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-full overflow-hidden bg-white">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[300px] shrink-0 border-r border-[#D8E6DC]">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#10261D]/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[300px] max-w-[85vw] border-r border-[#D8E6DC] shadow-xl animate-fade-in">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Conversational Panel */}
      <main className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Chat Sub-Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D8E6DC] bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex lg:hidden cursor-pointer h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D8E6DC] text-[#10261D] hover:bg-[#F6FAF7]"
              aria-label="Open suggestions and history sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-[#10261D]">
                SmartFAQ Assistant
              </h1>
              <p className="truncate text-xs text-[#5A7366] tabular-nums">
                Greenfield Institute · {faqs.length || 40} verified FAQs · Threshold{' '}
                {threshold.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasUserMessages &&
              (confirmClearChat ? (
                <div className="flex items-center gap-1.5 rounded-lg border border-[#D8E6DC] bg-[#F6FAF7] px-2.5 py-1 text-xs">
                  <span className="hidden sm:inline font-medium text-[#10261D]">Clear chat?</span>
                  <button
                    type="button"
                    onClick={handleStartNewChat}
                    className="cursor-pointer rounded bg-[#113D2C] px-2.5 py-1 font-semibold text-white hover:bg-[#0B261B] whitespace-nowrap"
                  >
                    Yes, Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearChat(false)}
                    className="cursor-pointer rounded px-2 py-1 text-[#3C5649] hover:bg-white whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearChat(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D8E6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#3C5649] transition-colors hover:border-[#236B4F] hover:text-[#10261D] whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Chat
                </button>
              ))}
          </div>
        </div>

        {/* Message Thread */}
        <div
          className="flex-1 overflow-y-auto bg-[#FBFDFB] px-4 py-6 sm:px-6"
          role="log"
          aria-live="polite"
          aria-label="Conversation history"
        >
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    className="flex flex-col items-end animate-message-enter"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#113D2C] px-4 py-3 text-sm leading-relaxed text-white sm:max-w-[75%]">
                      {msg.text}
                    </div>
                    <span className="mt-1 px-1 text-[11px] text-[#5A7366] tabular-nums">
                      You · {formatTime(msg.timestamp)}
                    </span>
                  </div>
                );
              }

              const match = msg.match;
              const isDebugOpen = Boolean(expandedDebugIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className="flex flex-col items-start animate-message-enter"
                >
                  <div className="flex max-w-[92%] items-start gap-2.5 sm:max-w-[82%]">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#113D2C]">
                      <MessageSquare className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 text-sm leading-relaxed ${
                          msg.isError
                            ? 'border-red-200 bg-red-50/70 text-red-900'
                            : 'border-[#D8E6DC] bg-white text-[#10261D]'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>

                        {/* Error Retry Button */}
                        {msg.isError && msg.retryQuestion && (
                          <button
                            type="button"
                            onClick={() => void handleSend(msg.retryQuestion)}
                            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Retry Question
                          </button>
                        )}

                        {/* Suggestions (for fallback or related follow-ups) */}
                        {match && match.suggestions.length > 0 && (
                          <div className="mt-3.5 border-t border-[#EAF3EC] pt-3">
                            <p className="text-[11px] font-medium text-[#5A7366]">
                              {match.matched ? 'Related questions' : 'Did you mean one of these?'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {match.suggestions.map((suggestion) => (
                                <button
                                  key={suggestion.id}
                                  type="button"
                                  onClick={() => void handleSend(suggestion.question)}
                                  disabled={isSending}
                                  className="cursor-pointer rounded-lg border border-[#D8E6DC] bg-[#F6FAF7] px-2.5 py-1.5 text-left text-xs font-medium text-[#113D2C] transition-colors hover:border-[#236B4F] hover:bg-[#EAF3EC]"
                                >
                                  {suggestion.question}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quiet Metadata Line + Expandable NLP Inspector */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[11px] text-[#5A7366]">
                        <span>SmartFAQ</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTime(msg.timestamp)}</span>

                        {match && (
                          <>
                            <span aria-hidden="true">·</span>
                            {match.matched && match.faq ? (
                              <span>{match.faq.category}</span>
                            ) : (
                              <span>Fallback response</span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-[#113D2C]">
                              {Math.round(match.similarity * 100)}% match
                            </span>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => toggleDebug(msg.id)}
                              className="inline-flex cursor-pointer items-center gap-0.5 font-medium text-[#236B4F] hover:underline"
                              aria-expanded={isDebugOpen}
                            >
                              {isDebugOpen ? 'Hide NLP match' : 'View NLP match'}
                              {isDebugOpen ? (
                                <ChevronUp className="h-3 w-3" />
                              ) : (
                                <ChevronDown className="h-3 w-3" />
                              )}
                            </button>
                          </>
                        )}
                      </div>

                      {/* Expandable NLP Pipeline Details */}
                      {match && isDebugOpen && (
                        <div className="mt-2 rounded-xl border border-[#D8E6DC] bg-[#F6FAF7] p-3.5 text-xs animate-fade-in">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div>
                              <p className="font-medium text-[#5A7366]">Tokens (after stop words)</p>
                              <p className="mt-0.5 font-mono text-[#10261D] break-words">
                                {match.debug.filteredTokens.length > 0
                                  ? match.debug.filteredTokens.join(', ')
                                  : 'None'}
                              </p>
                            </div>
                            <div>
                              <p className="font-medium text-[#5A7366]">Porter stemmed terms</p>
                              <p className="mt-0.5 font-mono text-[#10261D] break-words">
                                {match.debug.stemmedTokens.length > 0
                                  ? match.debug.stemmedTokens.join(', ')
                                  : 'None'}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 border-t border-[#D8E6DC] pt-3">
                            <div className="flex items-center justify-between text-[11px] text-[#5A7366]">
                              <span>Top cosine similarity candidates</span>
                              <span className="font-mono tabular-nums">
                                Threshold: {match.threshold.toFixed(2)}
                              </span>
                            </div>
                            <div className="mt-2 space-y-2">
                              {match.debug.topMatches.map((candidate) => {
                                const passed = candidate.similarity >= match.threshold;
                                return (
                                  <div key={candidate.id}>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="truncate text-[#10261D]">
                                        {candidate.question}
                                      </span>
                                      <span
                                        className={`font-mono font-medium tabular-nums shrink-0 ${
                                          passed ? 'text-[#113D2C]' : 'text-[#5A7366]'
                                        }`}
                                      >
                                        {candidate.similarity.toFixed(4)}
                                      </span>
                                    </div>
                                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EAF3EC]">
                                      <div
                                        className={`h-full rounded-full ${
                                          passed ? 'bg-[#113D2C]' : 'bg-[#BBD3C2]'
                                        }`}
                                        style={{
                                          width: `${Math.min(
                                            100,
                                            Math.round(candidate.similarity * 100)
                                          )}%`,
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Welcome Quick-Start Cards when conversation is fresh */}
            {!hasUserMessages && !isSending && (
              <div className="pl-0 sm:pl-10">
                <p className="text-xs font-medium text-[#5A7366]">Popular questions to start with</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    'How can I apply for admission to Greenfield Institute?',
                    'What is the annual tuition fee structure?',
                    'What scholarships are available for meritorious students?',
                    'How is the placement record at Greenfield Institute?',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      className="cursor-pointer rounded-xl border border-[#D8E6DC] bg-white px-4 py-3 text-left text-xs font-medium text-[#10261D] transition-colors hover:border-[#236B4F] hover:bg-[#EAF3EC]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing / Loading Indicator */}
            {isSending && (
              <div className="flex items-start gap-2.5 animate-message-enter">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#113D2C]">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#D8E6DC] bg-white px-4 py-3.5"
                  aria-label="Matching your question"
                >
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#236B4F]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#236B4F]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#236B4F]" />
                  <span className="ml-2 text-xs text-[#5A7366]">Matching FAQ vectors...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Composer */}
        <div className="border-t border-[#D8E6DC] bg-white px-4 py-3.5 sm:px-6">
          <form onSubmit={handleFormSubmit} className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2.5 rounded-2xl border border-[#D8E6DC] bg-[#F6FAF7] p-2 transition-colors focus-within:border-[#236B4F] focus-within:bg-white">
              <textarea
                ref={inputRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder="Ask about admissions, courses, fees, scholarships, exams..."
                aria-label="Type your question"
                className="max-h-28 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-[#10261D] placeholder:text-[#5A7366] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || inputValue.trim().length === 0}
                aria-label="Send message"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#113D2C] text-white transition-colors hover:bg-[#0B261B] disabled:cursor-not-allowed disabled:bg-[#BBD3C2]"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-[#5A7366]">
              <span>Press Enter to send · Matched via TF-IDF cosine similarity</span>
              {charCount > 350 && (
                <span className="tabular-nums">
                  {charCount}/{MAX_QUESTION_LENGTH}
                </span>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
