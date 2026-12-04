import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import EspaceSurfrider from './EspaceSurfrider.jsx'

// Leaflet a besoin d'un vrai navigateur : la carte a ses propres tests.
vi.mock('./surfrider/CarteSpots.jsx', () => ({
  default: ({ spots }) => <div data-testid="carte">{spots.map(({ spot }) => spot).join(', ')}</div>,
}))

const STATISTIQUES = {
  periode: { du: '2026-01-01', au: '2026-12-04' },
  total_sessions: 3,
  surfeurs: 2,
  duree_totale_minutes: 185,
  duree_moyenne_minutes: 62,
  par_mois: [{ mois: '2026-11', sessions: 3, minutes: 185 }],
  par_spot: [
    { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444, sessions: 2, minutes: 140 },
    { ville: 'Anglet', spot: 'Spot secret', latitude: null, longitude: null, sessions: 1, minutes: 45 },
  ],
  par_spot_mois: [
    { ville: 'Anglet', spot: 'Spot secret', mois: '2026-11', sessions: 1, minutes: 45 },
    { ville: 'Hossegor', spot: 'La Gravière', mois: '2026-11', sessions: 2, minutes: 140 },
  ],
  produits: [],
  pollutions: [],
  frequentation_moyenne: {},
}

const SIGNALEMENT = {
  id: 'abc',
  date_session: '2026-11-20',
  ville: 'Hossegor',
  spot: 'La Gravière',
  latitude: 43.672,
  longitude: -1.444,
  pollutions: ['dechets', 'hydrocarbures'],
  observations: '<b>Plastique</b> partout',
}

function repondre(statistiques = STATISTIQUES, signalements = [SIGNALEMENT]) {
  return vi.fn(async (adresse) => ({
    ok: true,
    json: async () => (adresse.startsWith('/api/statistiques') ? statistiques : { signalements }),
  }))
}

beforeEach(() => {
  vi.stubGlobal('fetch', repondre())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EspaceSurfrider', () => {
  it('propose l’export CSV de toutes les sessions', async () => {
    render(<EspaceSurfrider />)

    const lien = screen.getByRole('link', { name: 'Exporter en CSV' })
    expect(lien).toHaveAttribute('href', '/api/export')
    expect(lien).toHaveAttribute('download')
    await screen.findByRole('heading', { name: 'En chiffres' })
  })

  it('affiche les chiffres de la période', async () => {
    render(<EspaceSurfrider />)

    expect(await screen.findByText('Douze derniers mois : du 1 janvier 2026 au 4 décembre 2026')).toBeInTheDocument()
    const chiffres = screen.getByRole('heading', { name: 'En chiffres' }).closest('section')
    expect(within(chiffres).getByText('Temps d’exposition cumulé').nextSibling).toHaveTextContent('3 h 05')
    expect(fetch).toHaveBeenCalledWith('/api/statistiques', { method: 'GET' })
    expect(fetch).toHaveBeenCalledWith('/api/signalements', { method: 'GET' })
  })

  it('groupe chiffres, carte et graphique, avec les signalements à part', async () => {
    const { container } = render(<EspaceSurfrider />)
    await screen.findByTestId('carte')

    const grille = within(container.querySelector('.surfrider-grille'))
    for (const titre of ['En chiffres', 'Carte du littoral', 'Temps d’exposition par mois']) {
      expect(grille.getByRole('heading', { level: 2, name: titre })).toBeInTheDocument()
    }
    expect(grille.queryByRole('heading', { name: 'Signalements de pollution' })).not.toBeInTheDocument()
  })

  it('place sur la carte les seuls spots qui ont une position, et cite les autres', async () => {
    render(<EspaceSurfrider />)

    expect(await screen.findByTestId('carte')).toHaveTextContent(/^La Gravière$/)
    expect(screen.getByText('Spots sans position connue : Spot secret (Anglet)')).toBeInTheDocument()
  })

  it('montre le temps d’exposition par mois, puis pour un seul spot', async () => {
    render(<EspaceSurfrider />)

    const section = (await screen.findByRole('heading', { name: 'Temps d’exposition par mois' })).closest('section')
    const tableau = await within(section).findByRole('table', { name: 'Temps d’exposition par mois' })
    const ligneNovembre = () => within(tableau).getByRole('row', { name: /nov\. 2026/ })
    expect(ligneNovembre()).toHaveTextContent('3 h 05')

    fireEvent.change(within(section).getByLabelText('Spot'), {
      target: { value: JSON.stringify(['Anglet', 'Spot secret']) },
    })

    expect(ligneNovembre()).toHaveTextContent('45 min')
  })

  it('liste les signalements de pollution, sans interpréter le texte saisi', async () => {
    render(<EspaceSurfrider />)

    const liste = await screen.findByRole('heading', { name: 'Signalements de pollution' })
    const section = liste.closest('section')
    expect(within(section).getByText('La Gravière (Hossegor)')).toBeInTheDocument()
    expect(within(section).getByText('20 novembre 2026')).toHaveAttribute('dateTime', '2026-11-20')
    expect(within(section).getByText('Déchets')).toBeInTheDocument()
    expect(within(section).getByText('Hydrocarbures')).toBeInTheDocument()
    expect(within(section).getByText('<b>Plastique</b> partout')).toBeInTheDocument()
  })

  it('affiche un code de pollution inconnu tel quel', async () => {
    vi.stubGlobal('fetch', repondre(STATISTIQUES, [{ ...SIGNALEMENT, pollutions: ['microplastiques'] }]))
    render(<EspaceSurfrider />)

    expect(await screen.findByText('microplastiques')).toBeInTheDocument()
  })

  it('l’indique quand il n’y a ni session ni signalement', async () => {
    vi.stubGlobal('fetch', repondre({ ...STATISTIQUES, total_sessions: 0, par_spot: [], par_mois: [], par_spot_mois: [] }, []))

    render(<EspaceSurfrider />)

    expect(await screen.findByText('Pas encore de données pour cette période.')).toBeInTheDocument()
    expect(screen.getByText('Aucune pollution signalée pour l’instant.')).toBeInTheDocument()
    expect(screen.queryByTestId('carte')).not.toBeInTheDocument()
  })

  it('signale une erreur et permet de réessayer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ erreur: 'Erreur du serveur. Réessaie dans un instant.' }) }))
    render(<EspaceSurfrider />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Erreur du serveur. Réessaie dans un instant.')

    vi.stubGlobal('fetch', repondre())
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Douze derniers mois : du 1 janvier 2026 au 4 décembre 2026')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
