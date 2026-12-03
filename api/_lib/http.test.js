// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MESSAGES_HTTP, creerFonction, lireCorpsJson, repondreErreur, repondreJson } from './http.js'

const requete = (methode, corps) =>
  new Request('https://woovy.test/api/exemple', { method: methode, body: corps })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('repondreJson et repondreErreur', () => {
  it('répond en JSON avec le statut et les en-têtes demandés', async () => {
    const reponse = repondreJson({ ok: true }, 201, { 'Cache-Control': 's-maxage=900' })

    expect(reponse.status).toBe(201)
    expect(reponse.headers.get('Content-Type')).toContain('application/json')
    expect(reponse.headers.get('Cache-Control')).toBe('s-maxage=900')
    await expect(reponse.json()).resolves.toEqual({ ok: true })
  })

  it('répond 200 par défaut', () => {
    expect(repondreJson({}).status).toBe(200)
  })

  it('n’ajoute « champs » que pour une erreur de validation', async () => {
    await expect(repondreErreur('Oups', 500).json()).resolves.toEqual({ erreur: 'Oups' })
    await expect(repondreErreur('Invalide', 400, { spot: 'Requis' }).json()).resolves.toEqual({
      erreur: 'Invalide',
      champs: { spot: 'Requis' },
    })
  })
})

describe('lireCorpsJson', () => {
  it('lit un corps JSON', async () => {
    await expect(lireCorpsJson(requete('POST', '{"a":1}'))).resolves.toEqual({ a: 1 })
  })

  it.each(['', 'pas du json'])('renvoie null pour le corps « %s »', async (corps) => {
    await expect(lireCorpsJson(requete('POST', corps))).resolves.toBeNull()
  })
})

describe('creerFonction', () => {
  it('appelle le gestionnaire de la méthode', async () => {
    const fonction = creerFonction({ GET: async () => repondreJson({ lu: true }) })

    const reponse = await fonction.fetch(requete('GET'))

    await expect(reponse.json()).resolves.toEqual({ lu: true })
  })

  it('répond 405 avec l’en-tête Allow pour une autre méthode', async () => {
    const fonction = creerFonction({ GET: async () => repondreJson({}), POST: async () => repondreJson({}) })

    const reponse = await fonction.fetch(requete('DELETE'))

    expect(reponse.status).toBe(405)
    expect(reponse.headers.get('Allow')).toBe('GET, POST')
    await expect(reponse.json()).resolves.toEqual({ erreur: MESSAGES_HTTP.methode })
  })

  it('répond 500 sans détail technique quand le gestionnaire échoue', async () => {
    const journal = vi.spyOn(console, 'error').mockImplementation(() => {})
    const panne = new Error('connexion refusée par la base')
    const fonction = creerFonction({
      GET: async () => {
        throw panne
      },
    })

    const reponse = await fonction.fetch(requete('GET'))

    expect(reponse.status).toBe(500)
    await expect(reponse.json()).resolves.toEqual({ erreur: MESSAGES_HTTP.interne })
    expect(journal).toHaveBeenCalledWith(panne)
  })
})
