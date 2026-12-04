import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LIMITE_MEMOIRE_MO, MESURES_MEMOIRE, TECHNIQUES_LEGERETE } from '../donnees/memoire.js'
import Legerete from './Legerete.jsx'

describe('Legerete', () => {
  it('affiche le budget mémoire de 300 Mo, les techniques et le tableau par écran', () => {
    render(<Legerete />)

    expect(screen.getByRole('heading', { level: 1, name: 'Légèreté et mémoire' })).toBeInTheDocument()
    expect(screen.getByText(`${LIMITE_MEMOIRE_MO} Mo`)).toBeInTheDocument()

    for (const technique of TECHNIQUES_LEGERETE) {
      expect(screen.getByRole('heading', { level: 3, name: technique.titre })).toBeInTheDocument()
    }

    const tableau = screen.getByRole('table', { name: 'Mesures par écran' })
    for (const mesure of MESURES_MEMOIRE) {
      expect(within(tableau).getByRole('rowheader', { name: mesure.ecran })).toBeInTheDocument()
    }
  })

  it('affiche la jauge et les pourcentages quand des mesures Chrome sont présentes', () => {
    render(
      <Legerete
        mesures={[
          { id: 'session', ecran: 'Ma session', memoireMo: 45, chunkGzipKo: 4.5 },
          { id: 'surfrider', ecran: 'Espace Surfrider', memoireMo: 90, chunkGzipKo: 53.8 },
        ]}
      />,
    )

    const jauge = screen.getByRole('progressbar', { name: 'Budget mémoire' })
    expect(jauge).toHaveAttribute('aria-valuemax', '300')
    expect(jauge).toHaveAttribute('aria-valuenow', '90')
    expect(screen.getByText('15 %')).toBeInTheDocument()
    expect(screen.getByText('30 %')).toBeInTheDocument()
  })

  it('affiche « Non mesuré » sans jauge quand les relevés Chrome ne sont pas encore saisis', () => {
    render(<Legerete mesures={[{ id: 'session', ecran: 'Ma session', memoireMo: null, chunkGzipKo: 4.5 }]} />)

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.getAllByText('Non mesuré').length).toBeGreaterThanOrEqual(2)
  })
})
