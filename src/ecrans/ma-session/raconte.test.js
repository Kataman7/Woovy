import { describe, expect, it } from 'vitest'
import { CHAMPS_PARTIELS } from '../../../partage/session.js'
import { appliquerChamps, libelleChamp, messageResultat } from './raconte.js'

const VALEURS = {
  ville: '',
  spot: '',
  heure_debut: '09:00',
  heure_fin: '10:00',
  produits: ['creme_solaire'],
  pollutions: [],
}

describe('appliquerChamps', () => {
  it('remplace les textes, réunit les listes et liste les champs remplis', () => {
    const { valeurs, remplis } = appliquerChamps(VALEURS, {
      ville: 'Hossegor',
      spot: 'La Nord',
      produits: ['creme_solaire', 'essence'],
      pollutions: ['mousse'],
    })
    expect(valeurs).toEqual({
      ...VALEURS,
      ville: 'Hossegor',
      spot: 'La Nord',
      produits: ['creme_solaire', 'essence'],
      pollutions: ['mousse'],
    })
    expect(remplis).toEqual(['ville', 'spot', 'produits', 'pollutions'])
  })

  it('place la durée avant l’heure de fin, même à cheval sur minuit', () => {
    expect(appliquerChamps(VALEURS, { duree_minutes: 90 })).toEqual({
      valeurs: { ...VALEURS, heure_debut: '08:30' },
      remplis: ['heure_debut'],
    })
    const nuit = appliquerChamps({ ...VALEURS, heure_fin: '00:30' }, { duree_minutes: 60 })
    expect(nuit.valeurs.heure_debut).toBe('23:30')
  })

  it('place la durée après une heure de début donnée', () => {
    expect(appliquerChamps(VALEURS, { heure_debut: '07:45', duree_minutes: 45 })).toEqual({
      valeurs: { ...VALEURS, heure_debut: '07:45', heure_fin: '08:30' },
      remplis: ['heure_debut', 'heure_fin'],
    })
  })

  it('ignore la durée quand les deux heures sont données', () => {
    const { valeurs, remplis } = appliquerChamps(VALEURS, {
      heure_debut: '07:00',
      heure_fin: '08:00',
      duree_minutes: 300,
    })
    expect([valeurs.heure_debut, valeurs.heure_fin]).toEqual(['07:00', '08:00'])
    expect(remplis).toEqual(['heure_debut', 'heure_fin'])
  })
})

describe('messageResultat', () => {
  it('cite les champs remplis par leur libellé', () => {
    expect(messageResultat(['spot', 'heure_debut'], 'ia')).toBe(
      'Champs remplis : Spot, Heure de début de baignade. Vérifie-les, puis enregistre ta session.',
    )
  })

  it('précise le remplissage sans IA', () => {
    expect(messageResultat(['bateaux_peche'], 'regles')).toBe(
      'Champs remplis : Bateaux de pêche. Vérifie-les, puis enregistre ta session. Remplissage simple, sans IA.',
    )
  })

  it('le dit quand rien n’est reconnu', () => {
    expect(messageResultat([], 'ia')).toBe('Aucun champ reconnu. Ajoute le spot ou la durée, par exemple.')
  })

  it('a un libellé pour chaque champ qu’un récit peut remplir', () => {
    const formulaire = CHAMPS_PARTIELS.filter((champ) => champ !== 'duree_minutes')
    expect(formulaire.filter((champ) => libelleChamp(champ) === champ)).toEqual([])
    expect(libelleChamp('inconnu')).toBe('inconnu')
  })
})
