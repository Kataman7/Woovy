import { describe, expect, it } from 'vitest'
import { CLE_OUVERTURE, DUREE_OUVERTURE_MS, ouvertureAMontrer, retenirOuverture } from './ouverture.js'

const stockageEnMemoire = () => {
  const valeurs = new Map()
  return {
    getItem: (cle) => (valeurs.has(cle) ? valeurs.get(cle) : null),
    setItem: (cle, valeur) => valeurs.set(cle, valeur),
  }
}

const stockageRefuse = {
  getItem: () => {
    throw new Error('refusé')
  },
  setItem: () => {
    throw new Error('refusé')
  },
}

describe('écran d’ouverture', () => {
  it('se montre à la première visite, puis plus jamais', () => {
    const stockage = stockageEnMemoire()
    expect(ouvertureAMontrer(stockage)).toBe(true)

    retenirOuverture(stockage)

    expect(stockage.getItem(CLE_OUVERTURE)).toBe('vue')
    expect(ouvertureAMontrer(stockage)).toBe(false)
  })

  it('ne bloque pas l’appli quand le stockage est refusé', () => {
    expect(ouvertureAMontrer(stockageRefuse)).toBe(false)
    expect(() => retenirOuverture(stockageRefuse)).not.toThrow()
  })

  it('dure 1,2 seconde au plus', () => {
    expect(DUREE_OUVERTURE_MS).toBeLessThanOrEqual(1200)
  })
})
