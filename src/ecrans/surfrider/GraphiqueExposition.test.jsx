import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GraphiqueExposition from './GraphiqueExposition.jsx'

const STATISTIQUES = {
  periode: { du: '2026-01-01', au: '2026-12-04' },
  par_mois: [
    { mois: '2026-08', sessions: 5, minutes: 600 },
    { mois: '2026-11', sessions: 1, minutes: 45 },
  ],
  par_spot: [{ ville: 'Hossegor', spot: 'La Gravière', latitude: 43.67, longitude: -1.44, sessions: 6, minutes: 645 }],
  par_spot_mois: [],
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('GraphiqueExposition', () => {
  it('dessine une barre par mois non vide et nomme le plus fort', () => {
    const { container } = render(<GraphiqueExposition statistiques={STATISTIQUES} />)

    expect(container.querySelectorAll('.graphique-barre')).toHaveLength(2)
    expect(container.querySelector('.graphique-valeur')).toHaveTextContent('10 h 00')
    expect(screen.getByRole('img', { name: /Temps d’exposition par mois/ })).toBeInTheDocument()
  })

  it('affiche le détail du mois survolé, puis le retire', () => {
    const { container } = render(<GraphiqueExposition statistiques={STATISTIQUES} />)
    const cibles = container.querySelectorAll('.graphique-cible')

    fireEvent.pointerEnter(cibles[7])
    expect(container.querySelector('.graphique-bulle')).toHaveTextContent('août 202610 h 00 · 5 sessions')

    fireEvent.pointerLeave(container.querySelector('.graphique-zone'))
    expect(container.querySelector('.graphique-bulle')).toBeNull()

    fireEvent.pointerDown(cibles[10])
    expect(container.querySelector('.graphique-bulle')).toHaveTextContent('nov. 202645 min · 1 session')
  })

  it('suit la largeur de son conteneur', () => {
    let rappel
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(fonction) {
          rappel = fonction
        }
        observe() {}
        disconnect() {}
      },
    )
    const { container } = render(<GraphiqueExposition statistiques={STATISTIQUES} />)

    act(() => rappel([{ contentRect: { width: 600 } }]))
    expect(container.querySelector('svg')).toHaveAttribute('width', '600')

    act(() => rappel([{ contentRect: { width: 0 } }]))
    expect(container.querySelector('svg')).toHaveAttribute('width', '600')

    act(() => rappel([{ contentRect: { width: 60 } }]))
    expect(container.querySelector('svg')).toHaveAttribute('width', '240')
    for (const cible of container.querySelectorAll('.graphique-cible')) {
      expect(Number(cible.getAttribute('width'))).toBeGreaterThan(0)
    }
  })
})
