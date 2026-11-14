import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import ConversationalChatView from '@/features/conversational-chat/components/ConversationalChatView.tsx'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

describe('ConversationalChatView send button', () => {
  it('is enabled when not loading', () => {
    render(<ConversationalChatView sendRequestCallback={vi.fn()} messages={[]} isLoading={false} />)

    expect(screen.getByRole('button')).toBeEnabled()
  })

  it('is disabled while a response is loading', () => {
    render(<ConversationalChatView sendRequestCallback={vi.fn()} messages={[]} isLoading />)

    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('does not send the message when clicked while loading', async () => {
    const sendRequest = vi.fn().mockResolvedValue(undefined)
    render(<ConversationalChatView sendRequestCallback={sendRequest} messages={[]} isLoading />)

    await userEvent.type(screen.getByRole('textbox'), 'hola')
    await userEvent.click(screen.getByRole('button'))

    expect(sendRequest).not.toHaveBeenCalled()
  })

  it('sends the message when clicked while idle', async () => {
    const sendRequest = vi.fn().mockResolvedValue(undefined)
    render(
      <ConversationalChatView sendRequestCallback={sendRequest} messages={[]} isLoading={false} />,
    )

    await userEvent.type(screen.getByRole('textbox'), 'hola')
    await userEvent.click(screen.getByRole('button'))

    expect(sendRequest).toHaveBeenCalledWith('hola')
  })
})
