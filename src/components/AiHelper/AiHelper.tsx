import bigErrorLeft from './pictures/big-error-left.webp'
import bigErrorRight from './pictures/big-error-right.webp'
import bigListeningLeft from './pictures/big-listening-left.webp'
import bigListeningRight from './pictures/big-listening-right.webp'
import bigReadyLeft from './pictures/big-ready-left.webp'
import bigReadyRight from './pictures/big-ready-right.webp'
import bigThinkingLeft from './pictures/big-thinking-left.webp'
import bigThinkingRight from './pictures/big-thinking-right.webp'
import bigWritingLeft from './pictures/big-writing-left.webp'
import bigWritingRight from './pictures/big-writing-right.webp'
import smallError from './pictures/small-error.webp'
import smallListening from './pictures/small-listening.webp'
import smallReady from './pictures/small-ready.webp'
import smallThinking from './pictures/small-thinking.webp'
import smallWriting from './pictures/small-writing.webp'

export type AiHelperPose = 'listening' | 'thinking' | 'writing' | 'ready' | 'error'

export interface AiHelperProps {
  /** What the AI is doing. Use error only when the AI itself failed, never for a mistake people made. */
  pose?: AiHelperPose
  /** Big is the full body, from 96px. Small is only the head, from 48px to 95px. */
  size?: 'big' | 'small'
  /** Ally looks toward the content. Only for the big size: the head always looks right. */
  facing?: 'right' | 'left'
  /** In pixels, inside the limits of the size. It grows when people make the text bigger. */
  width?: number
  /** The address of your own character, instead of Ally. */
  picture?: string
}

const big = {
  listening: { left: bigListeningLeft, right: bigListeningRight },
  thinking: { left: bigThinkingLeft, right: bigThinkingRight },
  writing: { left: bigWritingLeft, right: bigWritingRight },
  ready: { left: bigReadyLeft, right: bigReadyRight },
  error: { left: bigErrorLeft, right: bigErrorRight },
}

const small = {
  listening: smallListening,
  thinking: smallThinking,
  writing: smallWriting,
  ready: smallReady,
  error: smallError,
}

/**
 * Ally, the AI helper. Only decoration: always say the same thing in words next to it,
 * and say that it is an AI. Use one Ally for a whole chat. AiStatus and PromptField
 * already bring one.
 */
export function AiHelper({
  pose = 'listening',
  size = 'big',
  facing = 'right',
  width = size === 'big' ? 240 : 50,
  picture = size === 'big' ? big[pose][facing] : small[pose],
}: AiHelperProps) {
  const safeWidth = size === 'big' ? Math.max(96, width) : Math.min(95, Math.max(48, width))

  return (
    <img
      className="wa11y-ai-helper"
      src={picture}
      alt=""
      // Lazy, so a picture that is hidden on this screen is not loaded.
      loading="lazy"
      width={safeWidth}
      height={safeWidth}
      style={{ width: `${safeWidth / 16}rem` }}
    />
  )
}
