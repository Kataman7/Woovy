import { describe, expect, it } from 'vitest'
import avisDemo from './avis-demo.json' with { type: 'json' }
import { NIVEAUX } from './conseil-regles.js'
import { THEMES, TRIS, avisDe, termesTechniques, themesDe, themesRecurrents, trierAvis } from './avis.js'
import { CATALOGUE, sectionsDe, trouverProduit } from './produits.js'

const [chaussettes, velo] = CATALOGUE
const ids = (tries) => tries.map(({ avis }) => avis.id)
const avis = (id, modifs = {}) => ({ id, produit_id: 'p', note: 4, date: '2026-11-01', auteur_niveau: 'expert', texte: 'Rien à signaler.', ...modifs })

describe('avis de démonstration', () => {
  it.each(avisDemo)('$id est complet et rattaché à un produit du catalogue', (un) => {
    expect(trouverProduit(un.produit_id)).not.toBeNull()
    expect(un.note).toBeGreaterThanOrEqual(1)
    expect(un.note).toBeLessThanOrEqual(5)
    expect(un.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(NIVEAUX).toContain(un.auteur_niveau)
    expect(un.texte.length).toBeGreaterThan(0)
  })

  it('a des identifiants uniques', () => {
    expect(new Set(avisDemo.map(({ id }) => id)).size).toBe(avisDemo.length)
  })

  it('donne les avis d’un produit, et aucun à un produit inconnu', () => {
    expect(avisDe(chaussettes.id)).toHaveLength(6)
    expect(avisDe('inconnu')).toEqual([])
  })

  it('ajoute la section « avis » aux produits qui en ont, après les points forts', () => {
    for (const produit of CATALOGUE) {
      const sections = sectionsDe(produit)
      expect(sections.indexOf('avis')).toBe(sections.indexOf('atouts') + 1)
    }
  })
})

describe('themesDe', () => {
  it('trouve les thèmes d’un texte, dans l’ordre de la liste', () => {
    expect(themesDe('Facile à régler, mais un peu cher. Parfait au spot.')).toEqual(['facilite', 'prix', 'mer'])
  })

  it('ne confond pas « eau douce » avec le confort', () => {
    expect(themesDe('Rince à l’eau douce.')).toEqual([])
  })

  it('reconnaît chaque thème par ses mots', () => {
    for (const [theme, mots] of Object.entries(THEMES)) expect(themesDe(mots[0])).toContain(theme)
  })
})

describe('termesTechniques', () => {
  it('prend les valeurs des caractéristiques, sans le niveau de pratique', () => {
    const termes = termesTechniques(velo)

    expect(termes).toContain('hydra')
    expect(termes).toContain('alumi')
    expect(termesTechniques(chaussettes)).not.toContain('début')
  })
})

describe('trierAvis', () => {
  it('met d’abord, pour un débutant, la prise en main, la taille et le confort', () => {
    const tries = trierAvis(avisDe(chaussettes.id), chaussettes, { tri: 'niveau', niveau: 'debutant' })

    expect(ids(tries)).toEqual(['chaussettes-1', 'chaussettes-4', 'chaussettes-3', 'chaussettes-6', 'chaussettes-2', 'chaussettes-5'])
    expect(tries[0].raisons).toEqual(['facilite', 'taille', 'confort', 'auteur', 'mer', 'recent'])
    expect(tries.at(-1).raisons).toEqual([])
  })

  it('met d’abord, pour un expert, les avis techniques et la solidité', () => {
    const tries = trierAvis(avisDe(chaussettes.id), chaussettes, { tri: 'niveau', niveau: 'expert' })

    expect(ids(tries)).toEqual(['chaussettes-6', 'chaussettes-2', 'chaussettes-5', 'chaussettes-4', 'chaussettes-1', 'chaussettes-3'])
    expect(tries[0].raisons).toEqual(['technique', 'durabilite', 'auteur', 'mer', 'recent'])
  })

  it('compte au plus trois points techniques par avis', () => {
    const technique = avis('a', { texte: 'Freins à disques hydrauliques, cadre aluminium, 12 vitesses.' })
    const auteur = avis('b', { texte: 'Freins à disques hydrauliques.', date: '2026-11-02' })

    // 3 points techniques plafonnés, contre 3 points techniques : départagés par la date.
    expect(ids(trierAvis([technique, auteur], velo, { tri: 'niveau', niveau: 'expert' }))).toEqual(['b', 'a'])
  })

  it('trie par date, ou par note croissante, sans raisons', () => {
    const liste = avisDe(velo.id)

    const recents = trierAvis(liste, velo, { tri: 'recents', niveau: 'expert' })
    expect(ids(recents)).toEqual(['velo-5', 'velo-1', 'velo-4', 'velo-2', 'velo-3', 'velo-6'])
    expect(recents.every(({ raisons }) => raisons.length === 0)).toBe(true)

    const notes = ids(trierAvis(liste, velo, { tri: 'notes_basses', niveau: 'expert' }))
    expect(notes).toEqual(['velo-3', 'velo-4', 'velo-2', 'velo-6', 'velo-5', 'velo-1'])
  })

  it('trie par date sans niveau choisi ou pour un tri inconnu', () => {
    const liste = [avis('a', { date: '2026-01-01' }), avis('b', { date: '2026-02-01' }), avis('c', { date: '2026-02-01' })]

    expect(ids(trierAvis(liste, velo, { tri: 'niveau', niveau: null }))).toEqual(['b', 'c', 'a'])
    expect(ids(trierAvis(liste, velo, { tri: 'autre', niveau: 'expert' }))).toEqual(['b', 'c', 'a'])
  })

  it('ne modifie pas la liste reçue', () => {
    const liste = avisDe(velo.id)
    const copie = [...liste]

    for (const tri of TRIS) trierAvis(liste, velo, { tri, niveau: 'debutant' })

    expect(liste).toEqual(copie)
  })
})

describe('themesRecurrents', () => {
  it('garde les thèmes cités au moins deux fois, du plus cité au moins cité', () => {
    expect(themesRecurrents(avisDe(chaussettes.id))).toEqual([
      { theme: 'mer', nombre: 4 },
      { theme: 'durabilite', nombre: 3 },
      { theme: 'confort', nombre: 2 },
      { theme: 'facilite', nombre: 2 },
      { theme: 'prix', nombre: 2 },
    ])
  })

  it('rend une liste vide sans avis', () => {
    expect(themesRecurrents([])).toEqual([])
  })
})
