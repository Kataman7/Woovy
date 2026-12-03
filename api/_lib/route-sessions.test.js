// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import fonction from '../sessions.js'
import { enregistrerSession } from './depot-sessions.js'
import { obtenirClient } from './supabase.js'

vi.mock('./supabase.js', () => ({ obtenirClient: vi.fn(() => 'client-de-test') }))
vi.mock('./depot-sessions.js', () => ({ enregistrerSession: vi.fn() }))

const saisie = {
  pseudo: 'Lea_40',
  ville: 'Hossegor',
  spot: 'La Gravière',
  date_session: '2026-11-20',
  heure_debut: '08:15',
  heure_fin: '09:45',
  baigneurs: 4,
  produits: ['creme_solaire'],
  symptomes: ['otite'],
}

const poster = (corps) =>
  fonction.fetch(
    new Request('https://woovy.test/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: typeof corps === 'string' ? corps : JSON.stringify(corps),
    }),
  )

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/sessions', () => {
  it('enregistre la session validée et répond 201', async () => {
    enregistrerSession.mockImplementation(async (_client, session) => ({ id: 'abc', ...session }))

    const reponse = await poster(saisie)

    expect(reponse.status).toBe(201)
    const { session } = await reponse.json()
    expect(session).toMatchObject({
      id: 'abc',
      pseudo: 'lea_40',
      duree_minutes: 90,
      activite: 'surf',
      baigneurs: 4,
      bateaux_peche: 0,
      produits: ['creme_solaire'],
      symptomes: ['otite'],
    })
    expect(enregistrerSession).toHaveBeenCalledWith('client-de-test', expect.objectContaining({ pseudo: 'lea_40' }))
  })

  it('répond 400 avec les champs en erreur, sans toucher à la base', async () => {
    const reponse = await poster({ ...saisie, spot: '', heure_fin: '25:00' })

    expect(reponse.status).toBe(400)
    await expect(reponse.json()).resolves.toEqual({
      erreur: 'Certains champs sont invalides.',
      champs: {
        spot: 'Ce champ est obligatoire.',
        heure_fin: 'Heure attendue au format HH:MM.',
      },
    })
    expect(obtenirClient).not.toHaveBeenCalled()
    expect(enregistrerSession).not.toHaveBeenCalled()
  })

  it('répond 400 pour un corps illisible', async () => {
    const reponse = await poster('ceci n’est pas du JSON')

    expect(reponse.status).toBe(400)
  })

  it('répond 500 quand la base échoue', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    enregistrerSession.mockRejectedValue(new Error('base indisponible'))

    const reponse = await poster(saisie)

    expect(reponse.status).toBe(500)
    await expect(reponse.json()).resolves.toEqual({ erreur: 'Erreur du serveur. Réessaie dans un instant.' })
  })

  it('refuse les autres méthodes', async () => {
    const reponse = await fonction.fetch(new Request('https://woovy.test/api/sessions', { method: 'DELETE' }))

    expect(reponse.status).toBe(405)
    expect(reponse.headers.get('Allow')).toBe('POST')
  })
})
