import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the heading and increments the counter on click', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /get started/i })
    ).toBeInTheDocument()

    const button = screen.getByRole('button', { name: /count is 0/i })
    expect(button).toBeInTheDocument()

    fireEvent.click(button)
    expect(button).toHaveTextContent('Count is 1')
  })
})
