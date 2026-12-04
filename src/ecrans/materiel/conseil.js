// Conseil « Débutant / Expert » de Mon matériel (défi Decathlon, niveau 4).
// Le texte vient de POST /api/conseil (docs/api.md) : IA ou moteur de règles.
import { NIVEAUX, estNiveau } from '../../../partage/conseil-regles.js'
import { appelerApi } from '../../client-api.js'
import { TEXTES } from '../../textes.js'

const C = TEXTES.materiel.conseil
const CLE = 'woovy-niveau'

export { NIVEAUX }

/** Niveau retenu sur l'appareil, ou null s'il est absent, abîmé ou illisible. */
export function lireNiveau(stockage) {
  try {
    const niveau = stockage.getItem(CLE)
    return estNiveau(niveau) ? niveau : null
  } catch {
    return null
  }
}

/** Retient le niveau ; un stockage plein ou refusé ne bloque pas la page. */
export function ecrireNiveau(stockage, niveau) {
  try {
    stockage.setItem(CLE, niveau)
  } catch {
    // Le niveau reste valable pour la visite en cours.
  }
}

/** Mention affichée sous le conseil, d'après sa source. */
export const mentionSource = (source) => (source === 'ia' ? C.source_ia : C.source_regles)

/** Conseil d'un produit pour un niveau ; null tant qu'aucun niveau n'est choisi. */
export async function demanderConseil(produitId, niveau) {
  if (!niveau) return null
  return appelerApi('/api/conseil', { methode: 'POST', corps: { produit_id: produitId, niveau } })
}
