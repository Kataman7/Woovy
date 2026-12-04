// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { champsParRegles, lireDuree } from './saisie-regles.js'

describe('lireDuree', () => {
  it.each([
    ['1h30', 90],
    ['2 h', 120],
    ['1 h 05', 65],
    ['45 min', 45],
    ['20 minutes', 20],
    ['une heure et demie', 90],
    ['deux heures et quart', 135],
    ['3 heures', 180],
    ['trois quarts d heure', 45],
    ['une demi heure', 30],
  ])('lit « %s »', (texte, minutes) => {
    expect(lireDuree(texte)).toBe(minutes)
  })

  it('ne prend pas une heure de rendez-vous pour une durée', () => {
    expect(lireDuree('a 8h pendant 1h30')).toBe(90)
    expect(lireDuree('vers 7h')).toBeNull()
    expect(lireDuree('session au calme')).toBeNull()
  })
})

describe('champsParRegles', () => {
  it('reconnaît un spot de la liste et sa ville, avec accents ou non', () => {
    expect(champsParRegles('Super session à la Graviere, 1h30 dans l’eau !')).toEqual({
      ville: 'Hossegor',
      spot: 'La Gravière',
      duree_minutes: 90,
    })
  })

  it('départage deux spots du même nom grâce à la ville', () => {
    expect(champsParRegles('Grande Plage à Hendaye, une heure et demie')).toEqual({
      ville: 'Hendaye',
      spot: 'Grande Plage',
      duree_minutes: 90,
    })
  })

  it('garde le spot seul quand la ville manque pour départager', () => {
    expect(champsParRegles('Grande Plage ce matin')).toEqual({ spot: 'Grande Plage' })
  })

  it('garde la ville seule quand le spot est inconnu', () => {
    expect(champsParRegles('Biarritz, au pic du phare')).toEqual({ ville: 'Biarritz' })
  })

  it('lit les heures de début et de fin', () => {
    expect(champsParRegles('Surf à la Nord de 8h à 9h30')).toEqual({
      ville: 'Hossegor',
      spot: 'La Nord',
      heure_debut: '08:00',
      heure_fin: '09:30',
    })
  })

  it('ne renvoie rien quand rien n’est reconnu', () => {
    expect(champsParRegles('Belle journée.')).toEqual({})
  })
})
