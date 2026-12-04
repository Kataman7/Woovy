import { describe, expect, it } from 'vitest'
import { guideTailles, recommanderTaille } from './guide-tailles.js'
import { CATALOGUE } from './produits.js'

const produit = (tailles, details = []) => ({
  nom: 'Sans indice dans le nom',
  variantes: [{ tailles: tailles.map((taille) => ({ taille })) }],
  details,
})

describe('guideTailles', () => {
  it('lit les plages en cm écrites dans un détail, et le conseil entre deux tailles', () => {
    const guide = guideTailles(
      produit(['S', 'M', 'L'], [
        { titre: 'Poids', texte: 'S : 10,5 Kg\nM : 10,9 Kg' },
        { titre: 'Taille', texte: 'Entre deux tailles, prends la plus petite.\nS : 160 - 170 cm\nM : 170 - 180 cm\nXXL : 200 - 210 cm' },
      ]),
    )

    expect(guide).toEqual({
      unite: 'cm',
      plages: [
        { taille: 'S', min: 160, max: 170 },
        { taille: 'M', min: 170, max: 180 },
      ],
      conseil: 'Entre deux tailles, prends la plus petite.',
      min: 160,
      max: 180,
    })
  })

  it('sait se passer de conseil', () => {
    const guide = guideTailles(produit(['S', 'M'], [{ titre: 'Taille', texte: 'S : 160 - 170 cm\nM : 170 - 180 cm' }]))

    expect(guide.conseil).toBeNull()
  })

  it('lit les tailles en fourchette comme des pointures, sans doublon entre couleurs', () => {
    const chaussettes = CATALOGUE.find(({ variantes }) => variantes.length > 1)

    expect(guideTailles(chaussettes)).toMatchObject({ unite: 'pointure', min: 35, max: 46, conseil: null })
    expect(guideTailles(chaussettes).plages).toHaveLength(3)
  })

  it('renvoie null quand la fiche ne permet pas de guider', () => {
    expect(guideTailles(produit(['Unique']))).toBeNull()
    expect(guideTailles(produit(['39/42']))).toBeNull()
  })
})

describe('recommanderTaille', () => {
  const guide = {
    plages: [
      { taille: 'S', min: 160, max: 170 },
      { taille: 'M', min: 170, max: 180 },
    ],
  }

  it('donne la plage qui contient la mesure', () => {
    expect(recommanderTaille(guide, 175)).toEqual({ taille: 'M', entre: null })
  })

  it('choisit la plus petite à la limite de deux tailles', () => {
    expect(recommanderTaille(guide, 170)).toEqual({ taille: 'S', entre: ['S', 'M'] })
  })

  it('renvoie null hors des plages ou sans nombre', () => {
    expect(recommanderTaille(guide, 150)).toBeNull()
    expect(recommanderTaille(guide, Number.NaN)).toBeNull()
  })
})
