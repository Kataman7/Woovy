// Tri intelligent des avis clients de « Mon matériel » (défi Decathlon, niveau 4).
// Les avis sont des avis de démonstration (avis-demo.json), signalés comme tels à
// l'écran. Le tri lit le texte des avis et les caractéristiques du produit, jamais
// son nom : un produit ajouté au catalogue avec ses avis est trié sans toucher au code.
import avisDemo from './avis-demo.json' with { type: 'json' }

export const TRIS = ['niveau', 'recents', 'notes_basses']

// Mots qui signalent chaque thème (comparés au texte en minuscules).
export const THEMES = {
  taille: ['taille', 'pointure', 'serr'],
  confort: ['confort', 'douces', 'doux', 'au chaud'],
  facilite: ['facile', 'simple', 'prise en main', 'prendre en main', 'débute', 'premier', 'première'],
  durabilite: ['solide', 'tient', 'tiennent', 'résist', 'bouloch', 'corrosion', 'détend'],
  prix: ['prix', 'cher'],
  mer: ['surf', 'spot', 'plage', 'sable', 'salin', 'océan', 'côti'],
}

// Ce qu'un débutant cherche d'abord dans un avis.
const THEMES_DU_DEBUTANT = ['facilite', 'taille', 'confort']
const POINTS_THEME = 2
const POINTS_AUTEUR = 2
const MAX_TECHNIQUE = 3
const JOURS_RECENT = 45
const MIN_RECURRENT = 2
const LONGUEUR_RACINE = 5
// Le niveau visé par le produit n'est pas un détail technique.
const LIBELLE_NIVEAU = 'niveau de pratique'
const SEPARATEURS = /[^a-zà-ÿœ]+/
const JOUR_MS = 86_400_000

const AVIS_PAR_PRODUIT = avisDemo.reduce((parProduit, avis) => {
  parProduit.set(avis.produit_id, [...(parProduit.get(avis.produit_id) ?? []), avis])
  return parProduit
}, new Map())

/** Avis de démonstration d'un produit (liste vide s'il n'en a pas). */
export const avisDe = (produitId) => AVIS_PAR_PRODUIT.get(produitId) ?? []

/** Racines (cinq premières lettres) des mots assez longs d'un texte. */
const racines = (texte) =>
  new Set(
    texte
      .toLowerCase()
      .split(SEPARATEURS)
      .filter((mot) => mot.length >= LONGUEUR_RACINE)
      .map((mot) => mot.slice(0, LONGUEUR_RACINE)),
  )

/** Racines des termes techniques du produit, tirées des valeurs de ses caractéristiques. */
export function termesTechniques(produit) {
  const valeurs = produit.caracteristiques
    .filter((caracteristique) => caracteristique.libelle !== LIBELLE_NIVEAU)
    .flatMap((caracteristique) => caracteristique.valeurs)
  return racines(valeurs.join(' '))
}

/** Thèmes abordés par un texte, dans l'ordre de THEMES. */
export function themesDe(texte) {
  const minuscules = texte.toLowerCase()
  return Object.keys(THEMES).filter((theme) => THEMES[theme].some((mot) => minuscules.includes(mot)))
}

const enJours = (date) => Date.parse(date) / JOUR_MS

/** Raisons de remonter un avis pour ce niveau : [{ code, points }]. */
function raisonsPour(avis, niveau, contexte) {
  const themes = themesDe(avis.texte)
  const raisons = []
  if (niveau === 'debutant') {
    for (const theme of THEMES_DU_DEBUTANT) {
      if (themes.includes(theme)) raisons.push({ code: theme, points: POINTS_THEME })
    }
  } else {
    const techniques = [...racines(avis.texte)].filter((racine) => contexte.techniques.has(racine)).length
    if (techniques > 0) raisons.push({ code: 'technique', points: Math.min(techniques, MAX_TECHNIQUE) })
    if (themes.includes('durabilite')) raisons.push({ code: 'durabilite', points: 1 })
  }
  if (avis.auteur_niveau === niveau) raisons.push({ code: 'auteur', points: POINTS_AUTEUR })
  if (themes.includes('mer')) raisons.push({ code: 'mer', points: 1 })
  if (enJours(avis.date) >= contexte.seuilRecent) raisons.push({ code: 'recent', points: 1 })
  return raisons
}

const plusRecent = (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
const COMPARAISONS = {
  recents: plusRecent,
  notes_basses: (a, b) => a.note - b.note || plusRecent(a, b),
}

/**
 * Avis triés : [{ avis, raisons }].
 * - « niveau » : les avis les plus utiles au niveau choisi d'abord, avec les codes
 *   des raisons (thème, technique, auteur, mer, recent) ;
 * - « recents » et « notes_basses » : tri simple, sans raisons.
 * Sans niveau, « niveau » revient au tri par date.
 */
export function trierAvis(avis, produit, { tri, niveau }) {
  if (tri !== 'niveau' || !niveau) {
    return avis.toSorted(COMPARAISONS[tri] ?? plusRecent).map((un) => ({ avis: un, raisons: [] }))
  }
  const contexte = {
    techniques: termesTechniques(produit),
    seuilRecent: Math.max(...avis.map((un) => enJours(un.date))) - JOURS_RECENT,
  }
  return avis
    .map((un) => {
      const raisons = raisonsPour(un, niveau, contexte)
      return { avis: un, raisons: raisons.map(({ code }) => code), score: raisons.reduce((total, { points }) => total + points, 0) }
    })
    .sort((a, b) => b.score - a.score || plusRecent(a.avis, b.avis))
    .map(({ avis: un, raisons }) => ({ avis: un, raisons }))
}

/** Thèmes cités par au moins deux avis : [{ theme, nombre }], du plus cité au moins cité. */
export function themesRecurrents(avis) {
  const comptes = new Map(Object.keys(THEMES).map((theme) => [theme, 0]))
  for (const theme of avis.flatMap((un) => themesDe(un.texte))) comptes.set(theme, comptes.get(theme) + 1)
  return [...comptes]
    .map(([theme, nombre]) => ({ theme, nombre }))
    .filter(({ nombre }) => nombre >= MIN_RECURRENT)
    .sort((a, b) => b.nombre - a.nombre)
}
