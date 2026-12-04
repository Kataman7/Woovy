import { afterEach, describe, expect, it, vi } from 'vitest'
import { demanderConseil, ecrireNiveau, lireNiveau, mentionSource } from './conseil.js'

const stockage = (valeur) => ({ getItem: () => valeur, setItem: vi.fn() })
const stockageRefuse = {
  getItem: () => {
    throw new Error('Stockage refusé')
  },
  setItem: () => {
    throw new Error('Stockage plein')
  },
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('lireNiveau', () => {
  it('rend le niveau retenu', () => {
    expect(lireNiveau(stockage('debutant'))).toBe('debutant')
    expect(lireNiveau(stockage('expert'))).toBe('expert')
  })

  it('rend null pour un niveau absent, inconnu ou illisible', () => {
    expect(lireNiveau(stockage(null))).toBeNull()
    expect(lireNiveau(stockage('champion'))).toBeNull()
    expect(lireNiveau(stockageRefuse)).toBeNull()
  })
})

describe('ecrireNiveau', () => {
  it('retient le niveau, sans bloquer si le stockage le refuse', () => {
    const retenu = stockage(null)
    ecrireNiveau(retenu, 'expert')

    expect(retenu.setItem).toHaveBeenCalledWith('woovy-niveau', 'expert')
    expect(() => ecrireNiveau(stockageRefuse, 'expert')).not.toThrow()
  })
})

describe('mentionSource', () => {
  it('distingue l’IA du moteur de règles', () => {
    expect(mentionSource('ia')).toBe('Conseil rédigé par l’IA')
    expect(mentionSource('regles')).toBe('Conseil du moteur de règles')
  })
})

describe('demanderConseil', () => {
  it('n’appelle pas l’API sans niveau', async () => {
    vi.stubGlobal('fetch', vi.fn())

    expect(await demanderConseil('chaussettes', null)).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('envoie le produit et le niveau, et rend la réponse', async () => {
    const corps = { texte: 'Rince-les.', source: 'ia', en_cache: false }
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => corps })))

    expect(await demanderConseil('chaussettes', 'debutant')).toEqual(corps)
    expect(fetch).toHaveBeenCalledWith('/api/conseil', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ produit_id: 'chaussettes', niveau: 'debutant' }),
    })
  })
})
