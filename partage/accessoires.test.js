import { describe, expect, it } from 'vitest'
import { accessoiresDe, coucherDe, estPluvieux, finitDeNuit, usageDe } from './accessoires.js'

const produit = ({ caracteristiques = [], entretien = {} } = {}) => ({
  nom: 'Vélo chaussette planche',
  caracteristiques,
  details: [],
  entretien: { conseils: null, stockage: null, ...entretien },
})

const roulant = produit({
  caracteristiques: [
    { libelle: 'taille de roue', valeurs: ['700 mm'] },
    { libelle: 'charge maximale', valeurs: ['110,5 kg'] },
  ],
  entretien: { stockage: 'Rincer après un usage en milieu salin.' },
})
const lavable = produit({ entretien: { symboles: ['Température maximale de lavage de 30°C.'] } })
const doux = { heure: '2026-07-04T10:00', air_c: 24, eau_c: 20, vent_noeuds: 8, code_meteo: 1 }
const ids = (liste) => liste.map(({ id }) => id)

describe('usageDe', () => {
  it('déduit l’usage des caractéristiques et de l’entretien, pas du nom', () => {
    expect(usageDe(roulant)).toEqual({ roule: true, charge_kg: 110.5, lavable: false, sel: true, eclairage_fourni: false })
    expect(usageDe(lavable)).toEqual({ roule: false, charge_kg: null, lavable: true, sel: false, eclairage_fourni: false })
    expect(usageDe(produit())).toEqual({ roule: false, charge_kg: null, lavable: false, sel: false, eclairage_fourni: false })
  })
})

describe('météo et soleil', () => {
  it('reconnaît la pluie, les averses et l’orage', () => {
    expect([3, 51, 67, 80, 82, 95].map(estPluvieux)).toEqual([false, true, true, true, true, true])
    expect(estPluvieux(71)).toBe(false)
  })

  it('situe le coucher du soleil selon le mois', () => {
    expect(coucherDe('2026-12-04T10:00')).toBe(17)
    expect(coucherDe('2026-06-21T10:00')).toBe(22)
    expect(finitDeNuit('2026-12-04T15:00')).toBe(true)
    expect(finitDeNuit('2026-12-04T14:00')).toBe(false)
  })
})

describe('accessoiresDe', () => {
  it('garde l’essentiel sans conditions connues', () => {
    expect(ids(accessoiresDe(roulant, null))).toEqual(['porte_planche', 'antivol', 'anti_corrosion'])
    expect(ids(accessoiresDe(lavable, null))).toEqual(['sac_etanche'])
    expect(accessoiresDe(produit(), null)).toEqual([])
  })

  it('n’ajoute rien par beau temps en journée', () => {
    expect(ids(accessoiresDe(roulant, doux))).toEqual(['porte_planche', 'antivol', 'anti_corrosion'])
    expect(ids(accessoiresDe(lavable, doux))).toEqual(['sac_etanche'])
  })

  it('adapte le vélo à la nuit, à la pluie, au froid et au vent', () => {
    const soir = { ...doux, heure: '2026-12-04T16:00', code_meteo: 63, air_c: 15, vent_noeuds: 25 }

    expect(accessoiresDe(roulant, soir)).toEqual([
      { id: 'porte_planche', valeurs: { charge: 110.5 } },
      { id: 'antivol', valeurs: {} },
      { id: 'eclairage', valeurs: { heure: 17 } },
      { id: 'garde_boue', valeurs: {} },
      { id: 'gants', valeurs: { air: 15, vent: 25 } },
      { id: 'anti_corrosion', valeurs: {} },
    ])
    expect(ids(accessoiresDe(roulant, { ...doux, air_c: 5 }))).toContain('gants')
  })

  it('adapte le textile à l’eau et à l’air frais, sans se tromper sur une mesure absente', () => {
    expect(ids(accessoiresDe(lavable, { ...doux, eau_c: 12 }))).toEqual(['chaussons', 'poncho', 'sac_etanche'])
    expect(ids(accessoiresDe(lavable, { ...doux, air_c: 13 }))).toEqual(['poncho', 'sac_etanche'])
    expect(ids(accessoiresDe(lavable, { ...doux, eau_c: null, air_c: undefined }))).toEqual(['sac_etanche'])
  })

  it('rappelle d’installer l’éclairage quand la fiche dit qu’il est livré avec le produit', () => {
    const equipe = {
      ...roulant,
      details: [{ titre: 'Dans la boîte', texte: 'Livré avec :\n- 1 sonnette\n- 1 éclairage avant et arrière' }],
    }
    const soir = { ...doux, heure: '2026-12-04T16:00' }

    expect(usageDe(equipe).eclairage_fourni).toBe(true)
    expect(ids(accessoiresDe(equipe, soir))).toContain('eclairage_fourni')
    expect(ids(accessoiresDe(equipe, soir))).not.toContain('eclairage')
  })

  it('ne propose pas de porte-planche sans charge maximale connue', () => {
    const sansCharge = produit({ caracteristiques: [{ libelle: 'taille de roue', valeurs: ['700 mm'] }] })

    expect(ids(accessoiresDe(sansCharge, null))).toEqual(['antivol'])
  })
})
