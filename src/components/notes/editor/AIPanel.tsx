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

type WritingAction =
  | 'improve'
  | 'expand'
  | 'shorten'
  | 'rewrite'
  | 'continue'
  | 'change-tone'

async function readStreamingResponse(
  response: Response,
  onText: (text: string) => void
): Promise<string> {
  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || 'Unable to complete the AI request.')
  }

  if (!response.body) {
    return ''
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let result = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    result += decoder.decode(value, { stream: true })
    onText(result)
  }

  return result
}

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
] as const satisfies readonly {
  id: WritingAction
  label: string
  description: string
  icon: typeof WandSparkles
}[]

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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId }),
        signal: AbortSignal.timeout(30000),
      })

      await readStreamingResponse(response, setSummary)

      const remainingRequests = response.headers.get('X-RateLimit-Remaining')
      if (remainingRequests !== null) {
        setRemaining(Number(remainingRequests))
      }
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          noteId,
          text: selectedText,
          action: activeAction,
          ...(activeAction === 'change-tone' ? { tone } : {}),
        }),
        signal: AbortSignal.timeout(30000),
      })

      await readStreamingResponse(response, setSuggestion)

      const remainingRequests = response.headers.get('X-RateLimit-Remaining')
      if (remainingRequests !== null) {
        setRemaining(Number(remainingRequests))
      }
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
    <aside className="absolute inset-y-0 right-0 z-60 flex w-90 max-w-[calc(100%-24px)] flex-col border-l border-[#F3F5F7] bg-[#FEF9F6] shadow-[-16px_0_40px_rgba(31,42,58,0.10)] backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[#7698D8]" />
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

            <div className="rounded-lg border border-[#B0C4F2]/60 bg-[#A2D6F0]/15 p-3">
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
                        ? 'border-[#B0C4F2] bg-[#A2D6F0]/35'
                        : 'border-[#F3F5F7] hover:border-[#B0C4F2] hover:bg-[#A2D6F0]/20'
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B0C4F2]/45 text-[#4F6696]">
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
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#A2D6F0]"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B0C4F2] px-4 py-3 text-sm font-medium text-[#1F2A3A] transition-colors hover:bg-[#A2D6F0] disabled:cursor-not-allowed disabled:opacity-60"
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

            <div className="rounded-xl border border-[#B0C4F2]/60 bg-[#A2D6F0]/15 p-3">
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
          className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition-colors hover:border-[#B0C4F2] hover:bg-[#A2D6F0]/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B0C4F2]/45 text-[#4F6696]">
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
