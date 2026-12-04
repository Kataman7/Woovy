// Mise en CSV des sessions pour GET /api/export (docs/api.md).

/** Colonnes dans l'ordre de l'objet « session ». */
export const COLONNES_EXPORT = [
  'id',
  'cree_le',
  'pseudo',
  'ville',
  'spot',
  'latitude',
  'longitude',
  'date_session',
  'heure_debut',
  'heure_fin',
  'duree_minutes',
  'activite',
  'baigneurs',
  'pratiquants_nautiques',
  'bateaux_peche',
  'bateaux_loisir',
  'bateaux_voile',
  'produits',
  'produit_autre',
  'pollutions',
  'symptomes',
  'observations',
]

const SEPARATEUR = ';'
const FIN_DE_LIGNE = '\r\n'
export const BOM = '﻿'
// Débuts de cellule qu'un tableur pourrait lire comme une formule.
const DEBUT_DE_FORMULE = /^[=+\-@\t\r]/
const A_ENTOURER = /[;"\r\n]/

/** Une valeur de la base devient une cellule CSV sûre. */
export function cellule(valeur) {
  if (valeur === null || valeur === undefined) return ''
  if (typeof valeur === 'number') return String(valeur)

  let texte = Array.isArray(valeur) ? valeur.join('|') : String(valeur)
  if (DEBUT_DE_FORMULE.test(texte)) texte = `'${texte}`
  return A_ENTOURER.test(texte) ? `"${texte.replaceAll('"', '""')}"` : texte
}

/** Les sessions en CSV : BOM, ligne d'en-tête, puis une ligne par session. */
export function sessionsEnCsv(sessions) {
  const lignes = [COLONNES_EXPORT.join(SEPARATEUR)]
  for (const session of sessions) {
    // Construit la ligne directement : plus de tableau de 22 cellules alloué
    // pour chaque session exportée.
    let ligne = cellule(session[COLONNES_EXPORT[0]])
    for (let rang = 1; rang < COLONNES_EXPORT.length; rang += 1) {
      ligne += SEPARATEUR + cellule(session[COLONNES_EXPORT[rang]])
    }
    lignes.push(ligne)
  }
  return `${BOM}${lignes.join(FIN_DE_LIGNE)}${FIN_DE_LIGNE}`
}
