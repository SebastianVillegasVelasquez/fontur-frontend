import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChatBubble } from '@/shared/components/ChatBubble.tsx'

describe('ChatBubble markdown', () => {
  it('renders bold markdown in assistant messages without literal asterisks', () => {
    render(<ChatBubble id="1" role="assistant" content="Esto es **importante**" />)

    const bold = screen.getByText('importante')
    expect(bold.tagName).toBe('STRONG')
    expect(screen.queryByText(/\*\*/)).toBeNull()
  })

  it('renders lists in assistant messages', () => {
    render(<ChatBubble id="2" role="assistant" content={'- uno\n- dos'} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('does not execute raw HTML', () => {
    const { container } = render(
      <ChatBubble id="3" role="assistant" content={'<script>alert(1)</script>hola'} />,
    )

    expect(container.querySelector('script')).toBeNull()
  })

  it('keeps user messages as plain text', () => {
    render(<ChatBubble id="4" role="user" content="**literal**" />)

    expect(screen.getByText('**literal**')).toBeTruthy()
  })
})
