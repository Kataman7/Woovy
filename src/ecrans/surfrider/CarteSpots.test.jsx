import { render, screen } from '@testing-library/react'
import L from 'leaflet'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CarteSpots from './CarteSpots.jsx'

vi.mock('leaflet', () => {
  const carte = { fitBounds: vi.fn(), setView: vi.fn(), remove: vi.fn() }
  const couche = () => {
    const objet = { addTo: vi.fn(() => objet), bindTooltip: vi.fn(() => objet) }
    return objet
  }
  return {
    default: {
      map: vi.fn(() => carte),
      tileLayer: vi.fn(couche),
      circleMarker: vi.fn(couche),
      featureGroup: vi.fn(() => ({ getBounds: () => 'limites' })),
    },
  }
})

const SPOTS = [
  { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444, sessions: 4, minutes: 400 },
  { ville: 'Anglet', spot: '<img src=x>', latitude: 43.526, longitude: -1.53, sessions: 1, minutes: 25 },
]

beforeEach(() => {
  vi.clearAllMocks()
})

describe('CarteSpots', () => {
  it('crée une carte OpenStreetMap nommée pour les lecteurs d’écran', () => {
    render(<CarteSpots spots={SPOTS} />)

    expect(screen.getByRole('region', { name: 'Carte des spots fréquentés' })).toBeInTheDocument()
    expect(L.tileLayer).toHaveBeenCalledWith(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      expect.objectContaining({ attribution: expect.stringContaining('OpenStreetMap') }),
    )
  })

  it('dessine un cercle par spot, plus grand pour plus d’exposition, et cadre sur eux', () => {
    render(<CarteSpots spots={SPOTS} />)

    expect(L.circleMarker).toHaveBeenNthCalledWith(1, [43.672, -1.444], { radius: 22, className: 'cercle-spot' })
    expect(L.circleMarker).toHaveBeenNthCalledWith(2, [43.526, -1.53], { radius: 10, className: 'cercle-spot' })
    expect(L.map.mock.results[0].value.fitBounds).toHaveBeenCalledWith('limites', expect.any(Object))
  })

  it('écrit les bulles en texte, jamais en HTML', () => {
    render(<CarteSpots spots={SPOTS} />)

    const bulle = L.circleMarker.mock.results[1].value.bindTooltip.mock.calls[0][0]
    expect(bulle.textContent).toBe('<img src=x> (Anglet) : 25 min, 1 session')
    expect(bulle.querySelector('img')).toBeNull()
  })

  it('montre la France quand aucun spot n’a de position, et libère la carte en partant', () => {
    const { unmount } = render(<CarteSpots spots={[]} />)
    const carte = L.map.mock.results[0].value

    expect(carte.setView).toHaveBeenCalledWith([46.6, 2.4], 5)
    unmount()
    expect(carte.remove).toHaveBeenCalled()
  })
})
