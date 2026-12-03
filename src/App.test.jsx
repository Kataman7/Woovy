import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(cleanup)

describe('App', () => {
  it('affiche le titre et incrémente le compteur au clic', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Get started',
    )

    const bouton = screen.getByRole('button', { name: /count is 0/i })
    fireEvent.click(bouton)
    expect(bouton.textContent).toBe('Count is 1')
  })
})
