// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { conseilParRegles } from '../../partage/conseil-regles.js'
import { trouverProduit } from '../../partage/produits.js'
import conseil from '../conseil.js'
import { enregistrerConseil, lireConseil } from './depot-conseils.js'
import { obtenirClient } from './supabase.js'

vi.mock('./supabase.js', () => ({ obtenirClient: vi.fn(() => 'client-de-test') }))
vi.mock('./depot-conseils.js', () => ({ lireConseil: vi.fn(), enregistrerConseil: vi.fn() }))

const VELO = trouverProduit('velo-gravel-grvl-af')
const MESSAGE_CLAUDE = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Conseil de Claude.' }] }

const demander = (corps, methode = 'POST') =>
  conseil.fetch(
    new Request('https://woovy.test/api/conseil', {
      method: methode,
      headers: { 'content-type': 'application/json' },
      body: methode === 'POST' ? JSON.stringify(corps) : undefined,
    }),
  )

let envoyer

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  lireConseil.mockResolvedValue(null)
  enregistrerConseil.mockResolvedValue()
  envoyer = vi.fn().mockResolvedValue(Response.json(MESSAGE_CLAUDE))
  vi.stubGlobal('fetch', envoyer)
  vi.stubEnv('ANTHROPIC_API_KEY', 'cle-test')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('POST /api/conseil', () => {
  it('renvoie le conseil gardé en base sans appeler Claude', async () => {
    lireConseil.mockResolvedValue('Conseil gardé.')

    const reponse = await demander({ produit_id: VELO.id, niveau: 'expert' })

    expect(reponse.status).toBe(200)
    await expect(reponse.json()).resolves.toEqual({ texte: 'Conseil gardé.', source: 'ia', en_cache: true })
    expect(lireConseil).toHaveBeenCalledWith('client-de-test', VELO.id, 'expert')
    expect(envoyer).not.toHaveBeenCalled()
  })

  it('appelle Claude avec la clé puis garde sa réponse en base', async () => {
    const reponse = await demander({ produit_id: VELO.id, niveau: 'debutant' })

    await expect(reponse.json()).resolves.toEqual({ texte: 'Conseil de Claude.', source: 'ia', en_cache: false })
    expect(envoyer.mock.calls[0][1].headers['x-api-key']).toBe('cle-test')
    expect(enregistrerConseil).toHaveBeenCalledWith('client-de-test', {
      produit_id: VELO.id,
      niveau: 'debutant',
      texte: 'Conseil de Claude.',
      modele: 'claude-haiku-5-5',
    })
  })

  it('répond avec Claude même si la base ne garde pas le conseil', async () => {
    enregistrerConseil.mockRejectedValue(new Error('base pleine'))

    await expect((await demander({ produit_id: VELO.id, niveau: 'expert' })).json()).resolves.toMatchObject({
      source: 'ia',
    })
  })

  it('répond avec le moteur de règles sans clé, sans rien garder', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '')

    const reponse = await demander({ produit_id: VELO.id, niveau: 'expert' })

    await expect(reponse.json()).resolves.toEqual({
      texte: conseilParRegles(VELO, 'expert'),
      source: 'regles',
      en_cache: false,
    })
    expect(envoyer).not.toHaveBeenCalled()
    expect(enregistrerConseil).not.toHaveBeenCalled()
  })

  it('répond avec le moteur de règles quand Claude est en erreur', async () => {
    envoyer.mockResolvedValue(Response.json({ type: 'error' }, { status: 500 }))

    const reponse = await demander({ produit_id: VELO.id, niveau: 'debutant' })

    await expect(reponse.json()).resolves.toMatchObject({ source: 'regles', en_cache: false })
    expect(enregistrerConseil).not.toHaveBeenCalled()
  })

  it('passe outre une base illisible ou absente', async () => {
    lireConseil.mockRejectedValue(new Error('base indisponible'))
    expect((await (await demander({ produit_id: VELO.id, niveau: 'expert' })).json()).source).toBe('ia')

    obtenirClient.mockImplementationOnce(() => {
      throw new Error('Variables SUPABASE_URL et SUPABASE_SECRET_KEY manquantes.')
    })
    vi.stubEnv('ANTHROPIC_API_KEY', '')
    expect((await (await demander({ produit_id: VELO.id, niveau: 'expert' })).json()).source).toBe('regles')
  })

  it('répond avec Claude sans enregistrer en base si Supabase est absent', async () => {
    obtenirClient.mockImplementationOnce(() => {
      throw new Error('Variables SUPABASE_URL et SUPABASE_SECRET_KEY manquantes.')
    })

    const reponse = await demander({ produit_id: VELO.id, niveau: 'expert' })

    await expect(reponse.json()).resolves.toMatchObject({ texte: 'Conseil de Claude.', source: 'ia', en_cache: false })
    expect(enregistrerConseil).not.toHaveBeenCalled()
  })

  it('répond 400 pour un produit inconnu ou un niveau invalide', async () => {
    const reponse = await demander({ produit_id: 'planche', niveau: 'moyen' })

    expect(reponse.status).toBe(400)
    await expect(reponse.json()).resolves.toEqual({
      erreur: 'Certains champs sont invalides.',
      champs: { produit_id: 'Produit inconnu.', niveau: 'Niveau attendu : debutant ou expert.' },
    })
    expect(envoyer).not.toHaveBeenCalled()
  })

  it('répond 400 pour un corps absent', async () => {
    const reponse = await conseil.fetch(new Request('https://woovy.test/api/conseil', { method: 'POST' }))
    expect(reponse.status).toBe(400)
  })

  it('refuse les autres méthodes', async () => {
    const reponse = await demander(null, 'GET')
    expect(reponse.status).toBe(405)
    expect(reponse.headers.get('Allow')).toBe('POST')
  })
})
