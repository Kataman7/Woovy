import { describe, expect, it } from 'vitest'
import { ECRANS, ECRAN_PAR_DEFAUT, ONGLETS, ecranDepuisHash, hashDe } from './navigation.js'

describe('navigation', () => {
  it('garde l’ordre imposé des onglets et ajoute la page produit', () => {
    expect(ONGLETS).toEqual(['conditions', 'session', 'carnet', 'surfrider'])
    expect(ECRANS).toEqual([...ONGLETS, 'materiel'])
  })

  it.each([
    ['#/carnet', 'carnet'],
    ['#carnet', 'carnet'],
    ['#/materiel', 'materiel'],
    ['', ECRAN_PAR_DEFAUT],
    ['#/inconnu', ECRAN_PAR_DEFAUT],
    [undefined, ECRAN_PAR_DEFAUT],
  ])('lit le hash %s comme l’écran %s', (hash, ecran) => {
    expect(ecranDepuisHash(hash)).toBe(ecran)
  })

  it('fabrique un hash relisible', () => {
    for (const ecran of ECRANS) {
      expect(ecranDepuisHash(hashDe(ecran))).toBe(ecran)
    }
  })
})
