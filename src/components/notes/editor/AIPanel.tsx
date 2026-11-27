'use client'

import { useEffect, useState } from 'react'
import {
  Sparkles,
  X,
  FileText,
  Loader2,
  Copy,
  Check,
  WandSparkles,
  Expand,
  Minimize2,
  RefreshCw,
  PenLine,
  MessageSquareText,
} from 'lucide-react'
import type { Editor } from '@tiptap/core'

interface AIPanelProps {
  noteId: string
  editor: Editor | null
  onClose: () => void
}

interface SummarizeResponse {
  data: {
    summary: string
    usage: {
      limit: number
      remaining: number
    }
  } | null
  error: string | null
}

interface WritingResponse {
  data: {
    suggestion: string
    usage: {
      limit: number
      remaining: number
    }
  } | null
  error: string | null
}

type WritingAction =
  | 'improve'
  | 'expand'
  | 'shorten'
  | 'rewrite'
  | 'continue'
  | 'change-tone'

const writingActions = [
  {
    id: 'improve',
    label: 'Improve writing',
    description: 'Fix grammar, clarity and flow.',
    icon: WandSparkles,
  },
  {
    id: 'expand',
    label: 'Expand',
    description: 'Add detail and explanation.',
    icon: Expand,
  },
  {
    id: 'shorten',
    label: 'Shorten',
    description: 'Make the text more concise.',
    icon: Minimize2,
  },
  {
    id: 'rewrite',
    label: 'Rewrite',
    description: 'Rephrase without changing meaning.',
    icon: RefreshCw,
  },
  {
    id: 'continue',
    label: 'Continue writing',
    description: 'Continue from where the text ends.',
    icon: PenLine,
  },
  {
    id: 'change-tone',
    label: 'Change tone',
    description: 'Adjust the writing style.',
    icon: MessageSquareText,
  },
] as const

export default function AIPanel({
  noteId,
  editor,
  onClose,
}: AIPanelProps) {
  const [summary, setSummary] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [remaining, setRemaining] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [selectedText, setSelectedText] = useState('')
  const [activeAction, setActiveAction] = useState<WritingAction | null>(null)
  const [tone, setTone] = useState('Professional')
  const [suggestion, setSuggestion] = useState('')
  const [isWriting, setIsWriting] = useState(false)

  useEffect(() => {
    if (!editor) {
      setSelectedText('')
      return
    }

    const updateSelection = () => {
      const { from, to } = editor.state.selection

      if (from === to) {
        setSelectedText('')
        return
      }

      const text = editor.state.doc.textBetween(from, to, '\n')
      setSelectedText(text)
    }

    updateSelection()

    editor.on('selectionUpdate', updateSelection)

    return () => {
      editor.off('selectionUpdate', updateSelection)
    }
  }, [editor])

  const handleSummarize = async () => {
    setIsLoading(true)
    setError('')
    setSummary('')

    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ noteId }),
      })

      const result: SummarizeResponse = await response.json()

      if (!response.ok || !result.data) {
        throw new Error(result.error || 'Unable to summarize this note.')
      }

      setSummary(result.data.summary)
      setRemaining(result.data.usage.remaining)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleWritingAction = async () => {
    if (!activeAction || !selectedText.trim()) return

    setIsWriting(true)
    setError('')
    setSuggestion('')

    try {
      const response = await fetch('/api/ai/write', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          noteId,
          text: selectedText,
          action: activeAction,
          ...(activeAction === 'change-tone' ? { tone } : {}),
        }),
      })

      const result: WritingResponse = await response.json()

      if (!response.ok || !result.data) {
        throw new Error(result.error || 'Unable to generate a suggestion.')
      }

      setSuggestion(result.data.suggestion)
      setRemaining(result.data.usage.remaining)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsWriting(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy the summary.')
    }
  }

  return (
    <aside className="absolute inset-y-0 right-0 z-30 flex w-80 flex-col border-l border-gray-100 bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-violet-500" />
          <span className="text-sm font-semibold text-gray-900">
            AI Assistant
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          aria-label="Close AI panel"
        >
          <X size={17} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
            Writing tools
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Get more out of your notes with AI.
          </p>
        </div>

        {selectedText && (
          <div className="mb-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
              Selected text
            </p>

            <div className="rounded-lg border border-violet-100 bg-violet-50/50 p-3">
              <p className="whitespace-pre-wrap text-xs leading-6 text-gray-600">
                {selectedText}
              </p>
            </div>
          </div>
        )}

        {selectedText && (
          <div className="mb-5">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-400">
              Writing assistant
            </p>

            <div className="space-y-2">
              {writingActions.map((action) => {
                const Icon = action.icon

                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => setActiveAction(action.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      activeAction === action.id
                        ? 'border-violet-300 bg-violet-50'
                        : 'border-gray-200 hover:border-violet-200 hover:bg-violet-50/50'
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                      <Icon size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {action.label}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {action.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {activeAction === 'change-tone' && (
          <div className="mb-5">
            <label className="mb-2 block text-xs font-medium text-gray-500">
              Choose a tone
            </label>

            <select
              value={tone}
              onChange={(event) => setTone(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-violet-300"
            >
              <option value="Professional">Professional</option>
              <option value="Casual">Casual</option>
              <option value="Academic">Academic</option>
              <option value="Friendly">Friendly</option>
              <option value="Persuasive">Persuasive</option>
              <option value="Simple and easy to understand">
                Simple and easy to understand
              </option>
            </select>
          </div>
        )}

        {activeAction && (
          <button
            type="button"
            onClick={handleWritingAction}
            disabled={isWriting || !selectedText.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isWriting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate suggestion
              </>
            )}
          </button>
        )}

        {suggestion && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
              AI suggestion
            </p>

            <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-3">
              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                {suggestion}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleSummarize}
          disabled={isLoading}
          className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition-colors hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            {isLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <FileText size={17} />
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-800">
              {isLoading ? 'Summarizing...' : 'Summarize note'}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              Extract the key ideas from this note.
            </p>
          </div>
        </button>

        {error && (
          <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
            <p className="text-xs leading-relaxed text-red-600">
              {error}
            </p>
          </div>
        )}

        {summary && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-800">
                Summary
              </p>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs text-gray-400 transition-colors hover:text-gray-700"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 p-3">
              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                {summary}
              </p>
            </div>

            {remaining !== null && (
              <p className="mt-3 text-xs text-gray-400">
                {remaining} AI requests remaining today.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 px-4 py-3">
        <p className="text-center text-xs text-gray-400">
          Powered by Gemini
        </p>
      </div>
    </aside>
  )
}
