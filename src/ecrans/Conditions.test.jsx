import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lireMemoire } from './ma-session/formulaire.js'
import Conditions from './Conditions.jsx'

const ACTUEL = {
  heure: '2026-12-04T14:00',
  vagues_m: 1.52,
  vagues_direction: 299,
  vagues_periode_s: 11.3,
  houle_m: 1.5,
  houle_direction: 299,
  houle_periode_s: 9.4,
  eau_c: 15.1,
  niveau_mer_m: 0.6,
  air_c: 7.4,
  vent_noeuds: 7.1,
  vent_direction: 119,
  rafales_noeuds: 7.6,
  code_meteo: 3,
}

const CONDITIONS = {
  position: { latitude: 43.7, longitude: -1.46 },
  actuel: ACTUEL,
  heures: [ACTUEL, { ...ACTUEL, heure: '2026-12-04T15:00', niveau_mer_m: 1.1 }],
  source: { nom: 'Weather data by Open-Meteo.com', url: 'https://open-meteo.com/' },
}

const reponse = (corps, ok = true, status = 200) => ({ ok, status, json: async () => corps })

beforeEach(() => {
  localStorage.clear()
  globalThis.location.hash = '#/conditions'
  vi.stubGlobal('fetch', vi.fn(async () => reponse(CONDITIONS)))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Conditions', () => {
  it('affiche houle, vent, météo, eau et marée du premier spot', async () => {
    render(<Conditions />)

    expect(screen.getByRole('heading', { level: 1, name: 'Conditions' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Chargement…')
    expect(await screen.findByText('Prévision pour 14 h')).toBeInTheDocument()

    expect(screen.getByLabelText('Spot')).toHaveDisplayValue('Hossegor — La Gravière')
    expect(fetch).toHaveBeenCalledWith('/api/conditions?latitude=43.672&longitude=-1.444', { method: 'GET' })
    expect(screen.getByText('Houle').nextSibling).toHaveTextContent('1,5 m')
    expect(screen.getByText('Direction : ONO (299°)')).toBeInTheDocument()
    expect(screen.getByText('Vent').nextSibling).toHaveTextContent('7 nœuds')
    expect(screen.getByText('Couvert')).toBeInTheDocument()
    expect(screen.getByText('Eau').nextSibling).toHaveTextContent('15,1 °C')
    expect(screen.getByText('Marée montante')).toBeInTheDocument()
  })

  it('range la marée à côté des mesures, avec l’emplacement de la webcam', async () => {
    const { container } = render(<Conditions />)
    await screen.findByText('Prévision pour 14 h')

    const cote = container.querySelector('.conditions-cote')
    expect(within(cote).getByText('Marée montante')).toBeInTheDocument()
    expect(within(cote).getByRole('heading', { level: 2, name: 'Webcam en direct' })).toBeInTheDocument()
    expect(within(container.querySelector('.conditions-mesures')).queryByText('Marée')).not.toBeInTheDocument()
  })

  it('cite Open-Meteo avec un lien', async () => {
    render(<Conditions />)

    expect(screen.getByRole('link', { name: 'Weather data by Open-Meteo.com' })).toHaveAttribute(
      'href',
      'https://open-meteo.com/',
    )
    await screen.findByText('Prévision pour 14 h')
  })

  it('part du spot de la dernière session et recharge quand on change de spot', async () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Plomeur', spot: 'La Torche' }))
    render(<Conditions />)
    const choix = screen.getByLabelText('Spot')
    expect(choix).toHaveDisplayValue('Plomeur — La Torche')
    await screen.findByText('Prévision pour 14 h')

    fireEvent.change(choix, { target: { value: '5' } })

    expect(choix).toHaveDisplayValue('Biarritz — Côte des Basques')
    expect(screen.getByRole('status')).toHaveTextContent('Chargement…')
    await screen.findByText('Prévision pour 14 h')
    expect(fetch).toHaveBeenLastCalledWith('/api/conditions?latitude=43.478&longitude=-1.567', { method: 'GET' })
  })

  it('« Démarrer ma session » ouvre Ma session avec le spot choisi, sans perdre le pseudo', async () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'nage' }))
    render(<Conditions />)
    fireEvent.change(screen.getByLabelText('Spot'), { target: { value: '13' } })

    const bouton = screen.getByRole('link', { name: 'Démarrer ma session' })
    expect(bouton).toHaveAttribute('href', '#/session')
    fireEvent.click(bouton)

    expect(lireMemoire(localStorage)).toEqual({ pseudo: 'lea', ville: 'Plomeur', spot: 'La Torche', activite: 'nage' })
    await screen.findByText('Prévision pour 14 h')
  })

  it('affiche l’erreur et réessaie', async () => {
    fetch.mockResolvedValueOnce(reponse({ erreur: 'Les conditions sont indisponibles pour le moment.' }, false, 502))
    render(<Conditions />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Les conditions sont indisponibles pour le moment.')
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Prévision pour 14 h')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('signale des conditions non disponibles quand Open-Meteo ne renvoie aucune heure', async () => {
    fetch.mockResolvedValueOnce(reponse({ ...CONDITIONS, actuel: null, heures: [] }))
    render(<Conditions />)

    expect(await screen.findByText('Non disponible')).toBeInTheDocument()
    expect(screen.queryByText('Houle')).not.toBeInTheDocument()
  })
})
