import { SPOTS, trouverSpot } from '../../donnees/spots.js'
import { ecrireMemoire, lireMemoire } from '../ma-session/formulaire.js'
import { TEXTES } from '../../textes.js'

const T = TEXTES.conditions

// Écart sous lequel on considère que la mer ne bouge plus (en mètres par heure).
const SEUIL_ETALE_M = 0.05

const POINTS_CARDINAUX = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']

/** 299 → « ONO ». La direction est celle d'où viennent la houle ou le vent. */
export function pointCardinal(degres) {
  if (degres === null || degres === undefined) return null
  const secteur = Math.round((((degres % 360) + 360) % 360) / 22.5) % 16
  return POINTS_CARDINAUX[secteur]
}

/** Nombre à la française avec son unité : 1.5 → « 1,5 m ». Absent → « Non disponible ». */
export function formaterMesure(valeur, unite, decimales = 1) {
  if (valeur === null || valeur === undefined) return T.non_disponible
  const nombre = valeur.toLocaleString('fr-FR', { maximumFractionDigits: decimales })
  return `${nombre} ${unite}`
}

/** « 2026-12-04T14:00 » → « 14 h ». */
export function formaterHeure(heure) {
  return `${Number(heure.slice(11, 13))} h`
}

// Codes météo de l'OMM utilisés par Open-Meteo, regroupés par famille.
const FAMILLES_METEO = [
  [[0], 'degage'],
  [[1], 'plutot_degage'],
  [[2], 'nuageux'],
  [[3], 'couvert'],
  [[45, 48], 'brouillard'],
  [[51, 53, 55, 56, 57], 'bruine'],
  [[61, 63, 65, 66, 67], 'pluie'],
  [[71, 73, 75, 77], 'neige'],
  [[80, 81, 82], 'averses'],
  [[85, 86], 'averses_neige'],
  [[95, 96, 99], 'orage'],
]

/** Code météo → texte : 3 → « Couvert ». */
export function texteMeteo(code) {
  const famille = FAMILLES_METEO.find(([codes]) => codes.includes(code))
  return famille ? T.meteo_codes[famille[1]] : T.non_disponible
}

/** Sens de la marée d'après l'heure en cours et la suivante : « monte », « descend » ou « etale ». */
export function tendanceMer(heures) {
  const [maintenant, ensuite] = heures
  if (maintenant?.niveau_mer_m == null || ensuite?.niveau_mer_m == null) return null
  const ecart = ensuite.niveau_mer_m - maintenant.niveau_mer_m
  if (Math.abs(ecart) < SEUIL_ETALE_M) return 'etale'
  return ecart > 0 ? 'monte' : 'descend'
}

/** Prochaine pleine ou basse mer dans les heures prévues, ou null. */
export function prochainExtreme(heures) {
  const niveaux = heures.map(({ niveau_mer_m: niveau }) => niveau)
  for (let rang = 1; rang < niveaux.length - 1; rang += 1) {
    const [avant, ici, apres] = [niveaux[rang - 1], niveaux[rang], niveaux[rang + 1]]
    if (avant == null || ici == null || apres == null) continue
    if (ici >= avant && ici > apres) return { type: 'haute', heure: heures[rang].heure }
    if (ici <= avant && ici < apres) return { type: 'basse', heure: heures[rang].heure }
  }
  return null
}

/** Spot affiché à l'ouverture : celui de la dernière session s'il est connu, sinon le premier. */
export function spotDeDepart(stockage) {
  const { ville, spot } = lireMemoire(stockage)
  return trouverSpot(ville, spot) ?? SPOTS[0]
}

/** Prépare « Ma session » avec ce spot, en gardant le pseudo déjà retenu. */
export function preparerSession(stockage, { ville, spot }) {
  const { pseudo } = lireMemoire(stockage)
  ecrireMemoire(stockage, { pseudo, ville, spot })
}
