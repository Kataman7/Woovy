// Guide des tailles de « Mon matériel ». Tout se lit dans la fiche, jamais dans le nom :
// - des plages écrites dans un détail (« XS : 154 - 165 cm ») → on demande la taille en cm ;
// - des tailles en fourchette (« 39/42 ») → on demande la pointure.
import { taillesDe } from './variantes.js'

const PLAGE_CM = /^([A-Z0-9]{1,4})[ \t]{0,4}:[ \t]{0,4}(\d{2,3})[ \t]{0,4}-[ \t]{0,4}(\d{2,3})[ \t]{0,4}cm\b/i
const FOURCHETTE = /^(\d{2})\/(\d{2})$/
const ENTRE_DEUX = /entre (?:2|deux) tailles/i

const sansDoublon = (valeurs) => [...new Set(valeurs)]

function lirePlage(ligne) {
  const correspondance = PLAGE_CM.exec(ligne.trim())
  if (!correspondance) return null
  const [, taille, min, max] = correspondance
  return { taille, min: Number(min), max: Number(max) }
}

function trouverConseil(texte) {
  for (const ligne of texte.split('\n')) {
    const phrases = ligne.split('.')
    for (let i = 0; i < phrases.length - 1; i += 1) {
      const phrase = phrases[i].trim()
      if (ENTRE_DEUX.test(phrase)) return `${phrase}.`
    }
  }
  return null
}

function plagesEnCm(produit, connues) {
  for (const { texte } of produit.details) {
    const plages = texte
      .split('\n')
      .map(lirePlage)
      .filter((plage) => plage && connues.includes(plage.taille))
    if (plages.length > 1) return { unite: 'cm', plages, conseil: trouverConseil(texte) }
  }
  return null
}

function plagesEnPointure(connues) {
  const plages = connues
    .map((taille) => taille.match(FOURCHETTE))
    .filter(Boolean)
    .map(([taille, min, max]) => ({ taille, min: Number(min), max: Number(max) }))
  return plages.length > 1 ? { unite: 'pointure', plages, conseil: null } : null
}

/**
 * Guide du produit : unité demandée, plages par taille, conseil de la fiche pour qui
 * est entre deux tailles. null si la fiche ne permet pas de guider.
 */
export function guideTailles(produit) {
  const connues = sansDoublon(taillesDe(produit).map(({ taille }) => taille))
  const guide = plagesEnCm(produit, connues) ?? plagesEnPointure(connues)
  if (!guide) return null
  const bornes = guide.plages.flatMap(({ min, max }) => [min, max])
  return { ...guide, min: Math.min(...bornes), max: Math.max(...bornes) }
}

/**
 * Taille conseillée pour une mesure : la seule plage qui la contient, ou la plus petite
 * des deux quand on est à la limite (c'est le conseil des fiches Decathlon).
 * null si aucune taille ne convient.
 */
export function recommanderTaille(guide, mesure) {
  if (!Number.isFinite(mesure)) return null
  const possibles = guide.plages.filter(({ min, max }) => mesure >= min && mesure <= max)
  if (possibles.length === 0) return null
  return {
    taille: possibles[0].taille,
    entre: possibles.length > 1 ? possibles.map(({ taille }) => taille) : null,
  }
}
