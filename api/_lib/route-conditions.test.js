// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import conditions, { MESSAGE_INDISPONIBLE } from '../conditions.js'
import { MESSAGES_HTTP } from './http.js'
import { viderCacheConditions } from './open-meteo.js'

const appeler = (chemin, methode = 'GET') =>
  conditions.fetch(new Request(`https://woovy.test${chemin}`, { method: methode }))

const HEURE = '2026-12-04T00:00'
const MARINE = { latitude: 43.7, longitude: -1.46, hourly: { time: [HEURE], wave_height: [1.5] } }
const METEO = { latitude: 43.67, longitude: -1.44, hourly: { time: [HEURE], temperature_2m: [7.4] } }

beforeEach(() => {
  viderCacheConditions()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('GET /api/conditions', () => {
  it('renvoie les conditions fusionnées, en cache 30 minutes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => Response.json(url.includes('marine') ? MARINE : METEO)),
    )

    const reponse = await appeler('/api/conditions?latitude=43.67&longitude=-1.44')

    expect(reponse.status).toBe(200)
    expect(reponse.headers.get('Cache-Control')).toBe('public, s-maxage=1800')
    const corps = await reponse.json()
    expect(corps.actuel).toMatchObject({ heure: HEURE, vagues_m: 1.5, air_c: 7.4 })
  })

  it('refuse une position invalide sans appeler Open-Meteo', async () => {
    const chercher = vi.fn()
    vi.stubGlobal('fetch', chercher)

    const reponse = await appeler('/api/conditions?latitude=95')

    expect(reponse.status).toBe(400)
    expect(await reponse.json()).toMatchObject({ erreur: MESSAGES_HTTP.invalide })
    expect(chercher).not.toHaveBeenCalled()
  })

  it('répond 502 quand Open-Meteo est en erreur ou injoignable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })))
    const enErreur = await appeler('/api/conditions?latitude=43.67&longitude=-1.44')
    expect(enErreur.status).toBe(502)
    expect(await enErreur.json()).toEqual({ erreur: MESSAGE_INDISPONIBLE })

    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('réseau'))))
    expect((await appeler('/api/conditions?latitude=43.67&longitude=-1.44')).status).toBe(502)
  })

  it('refuse les autres méthodes', async () => {
    expect((await appeler('/api/conditions', 'POST')).status).toBe(405)
  })
})
