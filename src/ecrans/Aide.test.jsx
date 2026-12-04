import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Aide from './Aide.jsx'

describe('Aide', () => {
  it('montre le QR code avec un texte alternatif, chargé à la demande', () => {
    render(<Aide />)

    expect(screen.getByRole('heading', { level: 1, name: 'Besoin d’aide ?' })).toBeInTheDocument()
    expect(screen.getByText('Scanne ce code pour retrouver Woovy sur ton téléphone.')).toBeInTheDocument()
    const qr = screen.getByRole('img', { name: 'QR code qui ouvre le site woovy.vercel.app' })
    expect(qr).toHaveAttribute('loading', 'lazy')
    expect(qr.getAttribute('src')).toMatch(/qr_aide_woovy/)
  })
})
