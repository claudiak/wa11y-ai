/** The logic of a chat for the recipes and templates. The answers are examples: in your app they come from your AI. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { AiStatusValue } from '../components/AiStatus/poses'

export interface ExampleAnswer {
  /** The short answer, in one or two sentences. */
  text: string
  details?: string
  /** Buttons for this answer, instead of Copy answer and Try again. */
  actions?: ReactNode
  /** More about the answer, shown below it when it is complete. */
  after?: ReactNode
}

export interface ExampleMessage extends ExampleAnswer {
  id: number
  from: 'you' | 'ai'
  /** The names of the files that people sent with a question. */
  files?: string[]
  status?: 'complete' | 'writing' | 'stopped' | 'failed'
  /** What the AI was writing when people stopped it. */
  whole?: ExampleAnswer
}

interface Options {
  first?: ExampleMessage[]
  answer: ExampleAnswer | ((question: ExampleMessage) => ExampleAnswer)
  firstQuestion?: string
  firstFiles?: string[]
  /** The first try fails. */
  fails?: boolean
  /** Milliseconds before the AI starts to write. */
  wait?: number
  /** Milliseconds before the status says that it is taking longer. */
  longerAfter?: number
}

export function useExampleChat({
  first = [],
  answer,
  firstQuestion = '',
  firstFiles = [],
  fails = false,
  wait = 1200,
  longerAfter = 10000,
}: Options) {
  const [messages, setMessages] = useState(first)
  const [status, setStatus] = useState<AiStatusValue>('waiting')
  const [question, setQuestion] = useState(firstQuestion)
  const [files, setFiles] = useState(firstFiles)
  const [listening, setListening] = useState(false)
  const [willFail, setWillFail] = useState(fails)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clear = () => timers.current.forEach(clearTimeout)
  const later = (action: () => void, time: number) => timers.current.push(setTimeout(action, time))
  useEffect(() => clear, [])

  const changeLast = (change: Partial<ExampleMessage>) =>
    setMessages((all) => [...all.slice(0, -1), { ...all.at(-1)!, ...change }])

  function write(whole: ExampleAnswer, count: number) {
    const words = whole.text.split(' ')
    if (count > words.length) {
      changeLast({ ...whole, status: 'complete' })
      setStatus('ready')
      return
    }
    changeLast({ text: words.slice(0, count).join(' '), status: 'writing', whole })
    later(() => write(whole, count + 1), 90)
  }

  /** Answers the last question of `history`. */
  function start(history: ExampleMessage[]) {
    clear()
    setMessages(history)
    setStatus('thinking')
    if (longerAfter < wait) later(() => setStatus('taking-longer'), longerAfter)
    later(() => {
      const last = history.at(-1)!
      const next = { id: last.id + 1, from: 'ai' } as const
      if (willFail) {
        setWillFail(false)
        setMessages([
          ...history,
          {
            ...next,
            text: 'Sorry, something went wrong. The answer did not arrive.',
            details: 'This is our mistake, not yours. Your question is still here.',
            status: 'failed',
          },
        ])
        setStatus('error')
        return
      }
      setMessages([...history, { ...next, text: '', status: 'writing' }])
      setStatus('writing')
      write(typeof answer === 'function' ? answer(last) : answer, 1)
    }, wait)
  }

  return {
    messages,
    status,
    isBusy: ['thinking', 'writing', 'taking-longer'].includes(status),
    question,
    setQuestion,
    files,
    setFiles,
    listening,
    setListening,
    send(text: string) {
      setQuestion('')
      setFiles([])
      setListening(false)
      start([...messages, { id: (messages.at(-1)?.id ?? 0) + 1, from: 'you', text, files }])
    },
    stop() {
      clear()
      // What the AI already wrote stays.
      if (status === 'writing') changeLast({ status: 'stopped' })
      setStatus('stopped')
    },
    /** Asks the question before this answer again. */
    tryAgain: (index: number) => start(messages.slice(0, index)),
    /** Goes on with the last answer, after people stopped it. */
    goOn() {
      const { text, whole } = messages.at(-1)!
      if (!whole) return
      setStatus('writing')
      write(whole, text.split(' ').length + 1)
    },
  }
}

export type ExampleChatState = ReturnType<typeof useExampleChat>
