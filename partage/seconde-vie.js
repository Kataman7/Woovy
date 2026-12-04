// Seconde Vie et réparabilité : un indice calculé par Woovy sur la fiche du produit
// (pas un indice officiel), le poids carbone par année d'usage et les gestes qui
// font durer le produit. Tout vient des données, jamais du nom du produit.
import { estExposeAuSel } from './accessoires.js'

// Nombre de composants décrits à partir duquel les pièces sont identifiables.
const SEUIL_PIECES = 4
const GARANTIE_LONGUE_ANS = 2
// Durées d'usage comparées pour le poids carbone par année.
export const DUREES_USAGE_ANS = [1, 3, 5]

const TEMPERATURE_LAVAGE = /température maximale de lavage de (\d+)\s*°C/i

function maxMagasins(produit) {
  let max = 0
  for (const variante of produit.variantes) {
    for (const taille of variante.tailles) {
      if (taille.magasins > max) max = taille.magasins
    }
  }
  return max
}

function temperatureLavage(symboles) {
  for (const symbole of symboles) {
    const correspondance = TEMPERATURE_LAVAGE.exec(symbole)
    if (correspondance) return Number(correspondance[1])
  }
  return null
}

/** Critères de l'indice : [{ id, rempli, valeurs }], toujours dans le même ordre. */
export function criteresReparabilite(produit) {
  const annees = produit.garantie?.annees ?? 0
  const magasins = maxMagasins(produit)
  return [
    { id: 'notice', rempli: Boolean(produit.entretien.notice), valeurs: {} },
    { id: 'pieces', rempli: produit.details.length >= SEUIL_PIECES, valeurs: { nombre: produit.details.length } },
    { id: 'atelier', rempli: magasins > 0, valeurs: { magasins } },
    { id: 'garantie', rempli: annees >= GARANTIE_LONGUE_ANS, valeurs: { annees } },
    { id: 'entretien', rempli: Boolean(produit.entretien.conseils), valeurs: {} },
  ]
}

/** Indice : nombre de critères remplis sur le total. */
export function indiceReparabilite(criteres) {
  return { remplis: criteres.filter(({ rempli }) => rempli).length, total: criteres.length }
}

/** Poids carbone par année selon la durée d'usage, ou null si l'impact est inconnu. */
export function carboneParAnnee(produit) {
  const total = produit.impact_co2_kg?.total
  if (!total) return null
  return DUREES_USAGE_ANS.map((annees) => ({ annees, kg: Math.round((total / annees) * 100) / 100 }))
}

/** Gestes qui font durer le produit, tirés de sa fiche : [{ id, valeurs }]. */
export function gestesDurabilite(produit) {
  const { restriction, symboles = [] } = produit.entretien
  const temperature = temperatureLavage(symboles)
  const gestes = []
  if (temperature !== null) gestes.push({ id: 'lavage', valeurs: { temperature } })
  if (estExposeAuSel(produit.entretien)) gestes.push({ id: 'rincage', valeurs: {} })
  if (restriction) gestes.push({ id: 'restriction', valeurs: { texte: restriction } })
  gestes.push({ id: 'occasion', valeurs: {} })
  return gestes
}

/** Vrai si la fiche donne de quoi remplir le bloc Seconde Vie. */
export const aDesDonneesSecondeVie = (produit) => criteresReparabilite(produit).some(({ rempli }) => rempli)
