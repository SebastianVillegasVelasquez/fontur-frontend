import { createMemoryRouter } from 'react-router'
import OpsLayout from '@/features/rag-ops/components/OpsLayout.tsx'
import { render, screen } from '@testing-library/react'
import { RouterProvider } from 'react-router/dom'
import userEvent from '@testing-library/user-event'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/ops',
        element: <OpsLayout />,
        children: [
          { index: true, element: <div>Summary stub</div> },
          { path: 'test', element: <div>Test stub</div> },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
}

describe('OpsSideBar navigation', () => {
  it('marks only "Prueba" as current on /ops/test', () => {
    renderAt('/ops/test')

    expect(screen.getByRole('link', { name: 'Prueba' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Resumen' })).not.toHaveAttribute('aria-current')
  })

  it('moves the current link when navigating from "Resumen" to "Prueba"', async () => {
    renderAt('/ops')
    const user = userEvent.setup()

    expect(screen.getByRole('link', { name: 'Resumen' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('link', { name: 'Prueba' }))

    expect(screen.getByRole('link', { name: 'Prueba' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Resumen' })).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Test stub')).toBeInTheDocument()
  })
})
