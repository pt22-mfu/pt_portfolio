import {
  ObiClientError,
  streamObiChat,
  type ObiSource,
} from "@/lib/obiClient";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const MAX_QUERY_LENGTH = 400;
const CHAR_COUNTER_THRESHOLD = 320;

function ObiCatIcon({
  className = "w-8 h-8",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle
        cx="20"
        cy="20"
        r="19"
        fill="#F0FDFA"
        stroke="#CCFBF1"
        strokeWidth="1.5"
      />
      <path d="M6.5 18.8 L9.2 5.2 L17.4 11.8 Z" fill="#0F172A" />
      <path d="M33.5 18.8 L30.8 5.2 L22.6 11.8 Z" fill="#0F172A" />
      <path d="M9.2 15.8 L10.7 8.8 L15.5 12.5 Z" fill="#0D9488" />
      <path d="M30.8 15.8 L29.3 8.8 L24.5 12.5 Z" fill="#0D9488" />
      <ellipse cx="20" cy="23" rx="15" ry="13.2" fill="#0F172A" />
      <path
        d="M20 14.2 L17.6 21 C13.2 21.6 9.6 24.3 9.6 28.4 C9.6 32.8 14.2 36.2 20 36.2 C25.8 36.2 30.4 32.8 30.4 28.4 C30.4 24.3 26.8 21.6 22.4 21 Z"
        fill="#FFFFFF"
      />
      <ellipse cx="13.8" cy="20.4" rx="2.7" ry="2.9" fill="#0D9488" />
      <circle cx="14.7" cy="19.5" r="0.9" fill="#FFFFFF" />
      <ellipse cx="26.2" cy="20.4" rx="2.7" ry="2.9" fill="#0D9488" />
      <circle cx="27.1" cy="19.5" r="0.9" fill="#FFFFFF" />
      <path d="M18.1 25.2 L21.9 25.2 L20 27.4 Z" fill="#0F172A" />
      <path
        d="M16.9 29.1 Q18.5 30.4 20 28.7 Q21.5 30.4 23.1 29.1"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STARTER_PROMPTS = [
  "Who is PT and what does he enjoy building?",
  "Which projects should I check out first?",
  "Tell me about his experience and upcoming internship.",
  "How did he speed up CPU inference in Pump Impeller QC?",
] as const;

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources: ObiSource[];
  fallback?: boolean;
  cacheHit?: boolean;
  isStreaming?: boolean;
  error?: string;
  failedQuery?: string;
}

function isSafeHref(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("mailto:")
  );
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex =
    /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\((?:https?:\/\/|mailto:)[^)\s]+\)|https?:\/\/[^\s<]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[0.82em] text-slate-800 break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0F766E] font-medium underline decoration-[#0D9488]/40 underline-offset-2 hover:text-[#0D9488] break-words"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (/^https?:\/\//i.test(token)) {
      const stripped = token.replace(/[.,;:!?)\]}]+$/, "");
      const trailing = token.slice(stripped.length);
      if (isSafeHref(stripped)) {
        nodes.push(
          <a
            key={key}
            href={stripped}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0F766E] font-medium underline decoration-[#0D9488]/40 underline-offset-2 hover:text-[#0D9488] break-all"
          >
            {stripped}
          </a>
        );
        if (trailing) nodes.push(trailing);
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(
        <a
          key={key}
          href={`mailto:${token}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0F766E] font-medium underline decoration-[#0D9488]/40 underline-offset-2 hover:text-[#0D9488] break-all"
        >
          {token}
        </a>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function SafeMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-4 space-y-1.5 my-1.5">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-4 space-y-1.5 my-1.5">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        {renderInlineMarkdown(paragraphLines.join(" "), `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-2 text-sm text-slate-700">{blocks}</div>;
}

export default function ObiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        requestAnimationFrame(() => launcherRef.current?.focus());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const stopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg
      )
    );
  };

  const clearChat = () => {
    if (isStreaming) return;
    setMessages([]);
  };

  const sendQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isStreaming) return;

    const userMsgId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const assistantMsgId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setInput("");
    setIsStreaming(true);
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: "user",
        content: query,
        sources: [],
      },
      {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        sources: [],
        isStreaming: true,
      },
    ]);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamObiChat(
        query,
        {
          onMeta: (meta) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      sources: Array.isArray(meta.sources) ? meta.sources : [],
                      cacheHit: meta.cache_hit,
                    }
                  : msg
              )
            );
          },
          onToken: (token) => {
            if (!token.text) return;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: msg.content + token.text }
                  : msg
              )
            );
          },
          onDone: (done) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      isStreaming: false,
                      fallback: Boolean(done.fallback),
                      sources: done.fallback ? [] : msg.sources,
                    }
                  : msg
              )
            );
          },
          onError: (err) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      isStreaming: false,
                      error:
                        err.message ||
                        "Something went wrong while streaming the reply.",
                      failedQuery: query,
                    }
                  : msg
              )
            );
          },
        },
        controller.signal
      );

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId && msg.isStreaming
            ? { ...msg, isStreaming: false }
            : msg
        )
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, isStreaming: false } : msg
          )
        );
        return;
      }

      const errorMessage =
        err instanceof ObiClientError
          ? err.message
          : "Unable to reach Obi — please try again in a moment.";

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                isStreaming: false,
                error: errorMessage,
                failedQuery: query,
              }
            : msg
        )
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendQuery(input);
    }
  };

  const closePanel = () => {
    setIsOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const openPanel = () => {
    setIsOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={launcherRef}
            type="button"
            onClick={openPanel}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="Open Ask Obi AI portfolio assistant"
            aria-expanded={isOpen}
            aria-controls="obi-chat-panel"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-white text-slate-900 border border-slate-200 pl-2 pr-4 py-1.5 text-sm font-semibold shadow-lg shadow-slate-900/10 hover:border-teal-500/60 hover:shadow-xl transition-all"
          >
            <ObiCatIcon className="w-10 h-10 shrink-0" />
            <span className="inline-flex items-center gap-1.5">
              <span>
                Ask <span className="text-[#0D9488]">Obi</span>
              </span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#0D9488]"
              />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={closePanel}
              className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[1px] sm:hidden"
            />

            <motion.section
              id="obi-chat-panel"
              role="dialog"
              aria-modal="false"
              aria-label="Ask Obi — PT's Portfolio AI Assistant"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-x-0 bottom-0 z-50 w-full h-[85dvh] max-h-[100dvh] rounded-t-2xl sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[400px] sm:max-w-[calc(100vw-2.5rem)] sm:h-[600px] sm:max-h-[calc(100dvh-5rem)] sm:rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 flex flex-col overflow-hidden"
            >
              {/* Header */}
              <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-white shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ObiCatIcon
                    className="w-11 h-11 shrink-0"
                    label="Obi AI Assistant"
                  />
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900 leading-tight">
                      Obi
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      PT&apos;s portfolio guide
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={clearChat}
                    disabled={messages.length === 0 || isStreaming}
                    aria-label="Clear chat"
                    title="Clear chat"
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <RotateCcw size={13} />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={closePanel}
                    aria-label="Close Ask Obi"
                    title="Close (Esc)"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </header>

              {/* Message Viewport */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F8FAFC]">
                {messages.length === 0 ? (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-xs">
                      <p className="text-sm text-slate-700 leading-relaxed">
                        Hey! I&apos;m Obi. Curious about PT&apos;s story,
                        projects, or what he&apos;s up to next? Ask away.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 px-0.5">
                        Try asking
                      </p>
                      <div className="flex flex-col gap-2">
                        {STARTER_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendQuery(prompt)}
                            className="text-left text-xs font-medium text-slate-700 bg-white hover:bg-[#F0FDFA] hover:text-[#0F766E] border border-slate-200 hover:border-[#CCFBF1] rounded-xl px-3.5 py-2.5 transition-colors shadow-xs"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) =>
                    msg.role === "user" ? (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0D9488] text-white px-3.5 py-2.5 text-sm leading-relaxed shadow-xs">
                          {msg.content}
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[92%] space-y-2">
                          <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-3.5 py-3 shadow-xs">
                            {msg.isStreaming && msg.content.length === 0 ? (
                              <div
                                className="flex items-center gap-1.5 py-1"
                                aria-label="Obi is thinking"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] animate-bounce [animation-delay:-0.2s]" />
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] animate-bounce [animation-delay:-0.1s]" />
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] animate-bounce" />
                              </div>
                            ) : (
                              <>
                                {msg.content.length > 0 && (
                                  <SafeMarkdown content={msg.content} />
                                )}
                                {msg.isStreaming && (
                                  <span
                                    aria-hidden="true"
                                    className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#0D9488] animate-pulse rounded-xs"
                                  />
                                )}
                              </>
                            )}

                            {msg.error && (
                              <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-start justify-between gap-2 text-xs text-red-700">
                                <div className="flex items-start gap-1.5">
                                  <AlertCircle
                                    size={14}
                                    className="shrink-0 mt-0.5"
                                  />
                                  <span>{msg.error}</span>
                                </div>
                                {msg.failedQuery && (
                                  <button
                                    type="button"
                                    disabled={isStreaming}
                                    onClick={() =>
                                      void sendQuery(msg.failedQuery!)
                                    }
                                    className="inline-flex items-center gap-1 shrink-0 px-2 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-700 font-medium transition-colors"
                                  >
                                    <RefreshCw size={11} />
                                    <span>Retry</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {!msg.isStreaming &&
                            !msg.fallback &&
                            !msg.error &&
                            msg.sources.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pl-0.5">
                                {msg.sources.map((src, idx) => {
                                  const label = src.section || src.title;
                                  const tooltip = `${src.title} — ${src.section}`;
                                  if (
                                    src.source_url &&
                                    isSafeHref(src.source_url)
                                  ) {
                                    return (
                                      <a
                                        key={`${src.title}-${src.section}-${idx}`}
                                        href={src.source_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={tooltip}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] hover:bg-teal-100/70 text-[11px] font-medium max-w-full transition-colors"
                                      >
                                        <span className="truncate max-w-[230px]">
                                          {label}
                                        </span>
                                        <ExternalLink
                                          size={10}
                                          className="shrink-0"
                                        />
                                      </a>
                                    );
                                  }

                                  return (
                                    <span
                                      key={`${src.title}-${src.section}-${idx}`}
                                      title={tooltip}
                                      className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium truncate max-w-[250px]"
                                    >
                                      {label}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                        </div>
                      </div>
                    )
                  )
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <div className="border-t border-slate-200 bg-white px-3.5 pt-3 pb-2.5 shrink-0">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    maxLength={MAX_QUERY_LENGTH}
                    value={input}
                    disabled={isStreaming}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Obi anything about PT..."
                    aria-label="Ask Obi a question"
                    className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0D9488] disabled:opacity-60"
                  />

                  {isStreaming ? (
                    <button
                      type="button"
                      onClick={stopStreaming}
                      aria-label="Stop response"
                      title="Stop response"
                      className="inline-flex items-center justify-center h-10 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold gap-1.5 shrink-0 transition-colors"
                    >
                      <Square size={13} className="fill-current" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void sendQuery(input)}
                      disabled={input.trim().length === 0}
                      aria-label="Send message"
                      title="Send (Enter)"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white shrink-0 transition-colors"
                    >
                      <Send size={16} />
                    </button>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
                  <p className="text-[11px] text-slate-500">
                    Based on PT&apos;s portfolio &amp; resumes
                  </p>
                  {input.length > CHAR_COUNTER_THRESHOLD && (
                    <span
                      className={`text-[11px] font-mono ${
                        input.length >= MAX_QUERY_LENGTH
                          ? "text-amber-600 font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      {input.length}/{MAX_QUERY_LENGTH}
                    </span>
                  )}
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
