export interface AiLabelProps {
  /**
   * Generated: AI made all of it. Edited: a person made it, and AI changed part of it.
   * Suggestion: AI proposes it, and nobody checked it yet.
   */
  type?: 'generated' | 'edited' | 'suggestion'
  /** Your own word after "AI", for example in another language. */
  children?: string
}

/**
 * Says that AI made, changed or suggested the thing next to it. Put it before the content,
 * so people know first. On a picture, say it in the caption or the alt text too.
 * For any other status, use Badge.
 */
export function AiLabel({ type = 'generated', children = type }: AiLabelProps) {
  return (
    <span className="wa11y-ai-label">
      <span>AI</span> <span>{children}</span>
    </span>
  )
}
