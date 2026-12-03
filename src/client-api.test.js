import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErreurApi, appelerApi } from './client-api.js'

function simulerFetch(reponse) {
  const faux = vi.fn().mockResolvedValue(reponse)
  vi.stubGlobal('fetch', faux)
  return faux
}

const reponseJson = (corps, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('appelerApi', () => {
  it('fait un GET et renvoie le JSON', async () => {
    const faux = simulerFetch(reponseJson({ sessions: [] }))

    await expect(appelerApi('/api/sessions')).resolves.toEqual({ sessions: [] })
    expect(faux).toHaveBeenCalledWith('/api/sessions', { method: 'GET' })
  })

  it('ajoute les paramètres renseignés et ignore les vides', async () => {
    const faux = simulerFetch(reponseJson({}))

    await appelerApi('/api/sessions', {
      parametres: { pseudo: 'léa 40', limite: 10, ville: '', du: undefined, au: null },
    })

    expect(faux).toHaveBeenCalledWith('/api/sessions?pseudo=l%C3%A9a+40&limite=10', { method: 'GET' })
  })

  it('envoie un corps JSON', async () => {
    const faux = simulerFetch(reponseJson({ session: { id: '1' } }, 201))

    await appelerApi('/api/sessions', { methode: 'POST', corps: { pseudo: 'lea' } })

    expect(faux).toHaveBeenCalledWith('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"pseudo":"lea"}',
    })
  })

  it('transforme une erreur de validation en ErreurApi avec ses champs', async () => {
    simulerFetch(reponseJson({ erreur: 'Certains champs sont invalides.', champs: { spot: 'Ce champ est obligatoire.' } }, 400))

    const erreur = await appelerApi('/api/sessions', { methode: 'POST', corps: {} }).catch((e) => e)

    expect(erreur).toBeInstanceOf(ErreurApi)
    expect(erreur).toMatchObject({
      message: 'Certains champs sont invalides.',
      statut: 400,
      champs: { spot: 'Ce champ est obligatoire.' },
    })
  })

  it('donne un message par défaut quand l’erreur n’est pas du JSON', async () => {
    simulerFetch(new Response('<html>502</html>', { status: 502 }))

    const erreur = await appelerApi('/api/conditions').catch((e) => e)

    expect(erreur).toMatchObject({
      message: 'Une erreur est survenue. Réessaie dans un instant.',
      statut: 502,
      champs: {},
    })
  })

  it('signale une panne de réseau', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const erreur = await appelerApi('/api/sessions').catch((e) => e)

    expect(erreur).toBeInstanceOf(ErreurApi)
    expect(erreur.statut).toBe(0)
  })
})
