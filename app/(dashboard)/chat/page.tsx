"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  CalendarCheck,
  BarChart3,
  CreditCard,
  Bell,
  AlertTriangle,
  ArrowUp,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface StoredMessage {
  role: "user" | "assistant"
  content: string
  timestamp: string
}

const CHAT_STORAGE_KEY = "eduparent_chat_history"

function saveChatHistory(messages: Message[], studentId: number) {
  try {
    const key = `${CHAT_STORAGE_KEY}_${studentId}`
    const stored: StoredMessage[] = messages.map(m => ({
      role: m.role,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
    }))
    localStorage.setItem(key, JSON.stringify(stored))
  } catch {
    // localStorage might be full or unavailable
  }
}

function loadChatHistory(studentId: number): Message[] {
  try {
    const key = `${CHAT_STORAGE_KEY}_${studentId}`
    const stored = localStorage.getItem(key)
    if (!stored) return []
    const parsed: StoredMessage[] = JSON.parse(stored)
    return parsed.map(m => ({
      role: m.role,
      content: m.content,
      timestamp: new Date(m.timestamp),
    }))
  } catch {
    return []
  }
}

function clearChatHistory(studentId: number) {
  try {
    const key = `${CHAT_STORAGE_KEY}_${studentId}`
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

const suggestedQuestions = [
  { label: "Attendance report", icon: CalendarCheck, question: "What is my child's overall attendance this semester?" },
  { label: "CGPA & grades", icon: BarChart3, question: "What is the current CGPA and semester-wise performance?" },
  { label: "Backlogs check", icon: AlertTriangle, question: "Does my child have any backlogs or failed subjects?" },
  { label: "Fee status", icon: CreditCard, question: "What is the fee payment status? Are there any pending dues?" },
  { label: "Exam schedule", icon: Bell, question: "Are there any upcoming exams or assignment deadlines?" },
  { label: "Strengths & tips", icon: Sparkles, question: "What are my child's strong and weak subjects? Any improvement suggestions?" },
]

export default function ChatPage() {
  const { session } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load chat history from localStorage on mount
  useEffect(() => {
    if (session?.studentId && !historyLoaded) {
      const saved = loadChatHistory(session.studentId)
      if (saved.length > 0) {
        setMessages(saved)
      }
      setHistoryLoaded(true)
    }
  }, [session?.studentId, historyLoaded])

  // Save chat history to localStorage whenever messages change
  useEffect(() => {
    if (session?.studentId && historyLoaded && messages.length > 0) {
      saveChatHistory(messages, session.studentId)
    }
  }, [messages, session?.studentId, historyLoaded])

  const handleClearChat = useCallback(() => {
    if (session?.studentId) {
      clearChatHistory(session.studentId)
    }
    setMessages([])
    toast.success("Chat history cleared")
  }, [session?.studentId])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }, [input])

  async function sendMessage(content: string) {
    if (!content.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: true,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Failed to get response")
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error || "I'm sorry, I encountered an error. Please try again.",
            timestamp: new Date(),
          },
        ])
        return
      }

      // Handle streaming response
      const contentType = res.headers.get("content-type") || ""
      if (contentType.includes("text/event-stream")) {
        const reader = res.body?.getReader()
        if (!reader) throw new Error("No reader")

        const decoder = new TextDecoder()
        let accumulatedContent = ""

        // Add empty assistant message
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "", timestamp: new Date() },
        ])

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split("\n")

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6)
              if (data === "[DONE]") break
              try {
                const parsed = JSON.parse(data)
                if (parsed.content) {
                  accumulatedContent += parsed.content
                  const currentContent = accumulatedContent
                  setMessages((prev) => {
                    const updated = [...prev]
                    updated[updated.length - 1] = {
                      ...updated[updated.length - 1],
                      content: currentContent,
                    }
                    return updated
                  })
                }
                if (parsed.error) {
                  toast.error(parsed.error)
                }
              } catch {
                // skip malformed JSON
              }
            }
          }
        }
      } else {
        // Fallback: non-streaming response
        const data = await res.json()
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.message,
            timestamp: new Date(),
          },
        ])
      }
    } catch {
      toast.error("Network error. Please try again.")
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, there was a network error. Please check your connection and try again.",
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  function renderMessageContent(text: string) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={`bold-${index}`} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        )
      }
      return <span key={`text-${index}`}>{part}</span>
    })
  }

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)]">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {messages.length === 0 ? (
          /* Empty state — centered greeting + suggestions */
          <div className="flex flex-col items-center justify-center h-full px-4">
            <div className="flex size-14 items-center justify-center rounded-full bg-slate-900 mb-5">
              <Bot className="size-7 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 mb-1">
              How can I help you today?
            </h1>
            <p className="text-sm text-slate-500 mb-8 text-center max-w-md">
              Ask me anything about {session?.studentName}&apos;s attendance, grades, fees, or academic progress.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
              {suggestedQuestions.map((sq) => (
                <button
                  key={sq.label}
                  onClick={() => sendMessage(sq.question)}
                  className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/70 p-3.5 text-left text-sm transition-all hover:bg-white hover:shadow-sm hover:border-slate-300"
                >
                  <sq.icon className="size-4 text-slate-400 shrink-0" />
                  <span className="text-slate-600">{sq.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Message thread */
          <div className="mx-auto max-w-2xl px-4 py-6 space-y-6">
            {/* Clear chat button */}
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                className="text-xs text-slate-400 hover:text-slate-600 gap-1.5"
              >
                <Trash2 className="size-3" />
                Clear chat
              </Button>
            </div>

            {messages.map((msg, i) => (
              <div key={i} className="flex gap-3">
                {/* Avatar */}
                <div className={`flex size-8 shrink-0 items-center justify-center rounded-full mt-0.5 ${
                  msg.role === "assistant" ? "bg-slate-900" : "bg-slate-200"
                }`}>
                  {msg.role === "assistant" ? (
                    <Bot className="size-4 text-white" />
                  ) : (
                    <span className="text-xs font-semibold text-slate-700">
                      {session?.parentName?.[0]?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {msg.role === "assistant" ? "EduParent AI" : session?.parentName || "You"}
                  </p>
                  <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {renderMessageContent(msg.content)}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 mt-0.5">
                  <Bot className="size-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-500 mb-1">EduParent AI</p>
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
                    <span className="size-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
                    <span className="size-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area — pinned bottom, centered */}
      <div className="shrink-0 pb-4 pt-2 px-4">
        <div className="mx-auto max-w-2xl">
          <div className="relative flex items-end rounded-2xl border border-slate-200/80 bg-white shadow-sm focus-within:border-slate-300 focus-within:shadow-md transition-all">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message EduParent AI...`}
              className="flex-1 min-h-[52px] max-h-[200px] resize-none border-0 bg-transparent px-4 py-3.5 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-slate-400"
              rows={1}
              disabled={isLoading}
            />
            <div className="p-2">
              <Button
                onClick={() => sendMessage(input)}
                disabled={isLoading || !input.trim()}
                size="icon"
                className="size-8 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowUp className="size-4" />
                )}
              </Button>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">
            Powered by DeepSeek AI. Press Enter to send, Shift+Enter for new line.
          </p>
        </div>
      </div>
    </div>
  )
}
