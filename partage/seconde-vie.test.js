import { describe, expect, it } from 'vitest'
import {
  aDesDonneesSecondeVie,
  carboneParAnnee,
  criteresReparabilite,
  gestesDurabilite,
  indiceReparabilite,
} from './seconde-vie.js'

const detail = { titre: 'Pièce', texte: 'Description' }

const produit = (modifs = {}) => ({
  nom: 'Sans indice dans le nom',
  variantes: [{ tailles: [{ taille: 'M', magasins: 0 }] }],
  details: [],
  caracteristiques: [],
  garantie: { annees: 1 },
  entretien: { conseils: null, notice: null },
  impact_co2_kg: null,
  ...modifs,
})

describe('criteresReparabilite', () => {
  it('ne remplit aucun critère sans données', () => {
    const criteres = criteresReparabilite(produit({ garantie: undefined }))

    expect(criteres.map(({ id }) => id)).toEqual(['notice', 'pieces', 'atelier', 'garantie', 'entretien'])
    expect(indiceReparabilite(criteres)).toEqual({ remplis: 0, total: 5 })
    expect(criteres.find(({ id }) => id === 'garantie').valeurs).toEqual({ annees: 0 })
    expect(aDesDonneesSecondeVie(produit())).toBe(false)
  })

  it('remplit chaque critère d’après la fiche', () => {
    const complet = produit({
      variantes: [{ tailles: [{ magasins: 2 }, { magasins: 7 }] }],
      details: [detail, detail, detail, detail],
      garantie: { annees: 2 },
      entretien: { conseils: 'Lubrifier.', notice: 'https://exemple.fr/notice.pdf' },
    })
    const criteres = criteresReparabilite(complet)

    expect(indiceReparabilite(criteres)).toEqual({ remplis: 5, total: 5 })
    expect(criteres.find(({ id }) => id === 'atelier').valeurs).toEqual({ magasins: 7 })
    expect(criteres.find(({ id }) => id === 'pieces').valeurs).toEqual({ nombre: 4 })
    expect(aDesDonneesSecondeVie(complet)).toBe(true)
  })
})

describe('carboneParAnnee', () => {
  it('divise l’impact par les années d’usage, au centième', () => {
    expect(carboneParAnnee(produit({ impact_co2_kg: { total: 1.45 } }))).toEqual([
      { annees: 1, kg: 1.45 },
      { annees: 3, kg: 0.48 },
      { annees: 5, kg: 0.29 },
    ])
  })

  it('renvoie null quand l’impact est inconnu', () => {
    expect(carboneParAnnee(produit())).toBeNull()
  })
})

describe('gestesDurabilite', () => {
  it('propose toujours la Seconde Vie', () => {
    expect(gestesDurabilite(produit())).toEqual([{ id: 'occasion', valeurs: {} }])
  })

  it('tire lavage, rinçage et restriction de la fiche d’entretien', () => {
    const fiche = produit({
      entretien: {
        conseils: 'À l’abri de l’air salin.',
        restriction: 'Ne pas dépasser 110 kg.',
        symboles: ['Ne pas repasser.', 'Température maximale de lavage de 40°C. Traitement normal.'],
      },
    })

    expect(gestesDurabilite(fiche)).toEqual([
      { id: 'lavage', valeurs: { temperature: 40 } },
      { id: 'rincage', valeurs: {} },
      { id: 'restriction', valeurs: { texte: 'Ne pas dépasser 110 kg.' } },
      { id: 'occasion', valeurs: {} },
    ])
  })
})
