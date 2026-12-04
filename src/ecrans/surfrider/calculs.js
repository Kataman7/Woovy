// Calculs de l'Espace Surfrider : formats, séries du graphique, échelles.
// Fonctions pures, sans React.

const FORMAT_MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const FORMAT_MOIS_COURT = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' })
const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const FORMAT_NOMBRE = new Intl.NumberFormat('fr-FR')

const enDate = (texte) => new Date(`${texte}T00:00:00Z`)

/** 45 → « 45 min » ; 185 → « 3 h 05 ». */
export function formaterTemps(minutes) {
  if (minutes < 60) return `${minutes} min`
  const heures = Math.floor(minutes / 60)
  return `${FORMAT_NOMBRE.format(heures)} h ${String(minutes % 60).padStart(2, '0')}`
}

/** 1 → « 1 session » ; 1200 → « 1 200 sessions ». */
export function formaterSessions(nombre) {
  return `${FORMAT_NOMBRE.format(nombre)} ${nombre > 1 ? 'sessions' : 'session'}`
}

export const formaterNombre = (nombre) => FORMAT_NOMBRE.format(nombre)

/** « 2026-11 » → « nov. 2026 ». */
export const libelleMois = (mois) => FORMAT_MOIS.format(enDate(`${mois}-01`))

/** « 2026-11 » → « nov. », pour l'axe du graphique. */
export const libelleMoisCourt = (mois) => FORMAT_MOIS_COURT.format(enDate(`${mois}-01`))

/** « 2026-12-03 » → « 3 décembre 2026 ». */
export const libelleDate = (date) => FORMAT_DATE.format(enDate(date))

/** Les mois de la période, du premier au dernier inclus : « 2026-01 », « 2026-02 »… */
export function moisDeLaPeriode({ du, au }) {
  const [anneeDebut, moisDebut] = du.split('-').map(Number)
  const [anneeFin, moisFin] = au.split('-').map(Number)
  const liste = []
  for (let index = anneeDebut * 12 + moisDebut - 1; index <= anneeFin * 12 + moisFin - 1; index += 1) {
    liste.push(`${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`)
  }
  return liste
}

/** Identifiant d'un spot, sûr même si un nom contient un séparateur. */
export const cleDuSpot = ({ ville, spot }) => JSON.stringify([ville, spot])

/**
 * Temps d'exposition de chaque mois de la période, mois vides compris.
 * @param {object} statistiques réponse de GET /api/statistiques
 * @param {string|null} cleSpot null pour tous les spots
 */
export function serieEtMaximum(statistiques, cleSpot = null) {
  const lignes = cleSpot
    ? statistiques.par_spot_mois.filter((ligne) => cleDuSpot(ligne) === cleSpot)
    : statistiques.par_mois
  const parMois = new Map(lignes.map((ligne) => [ligne.mois, ligne]))
  const serie = []
  let maximum = 0
  for (const mois of moisDeLaPeriode(statistiques.periode)) {
    const ligne = parMois.get(mois)
    const minutes = ligne?.minutes ?? 0
    if (minutes > maximum) maximum = minutes
    serie.push({ mois, minutes, sessions: ligne?.sessions ?? 0 })
  }
  return { serie, maximum }
}

/** Série mensuelle seule, sans le maximum (compatibilité). */
export const serieMensuelle = (statistiques, cleSpot = null) => serieEtMaximum(statistiques, cleSpot).serie

// Pas possibles de l'axe, en minutes : des durées rondes, du quart d'heure à 1000 h.
const PAS = [15, 30, 60, 120, 300, 600, 1200, 3000, 6000, 12000, 30000, 60000]
const GRADUATIONS_MAX = 4

/** Graduations rondes de 0 jusqu'au-dessus du maximum. */
export function graduations(maximum) {
  const pas = PAS.find((candidat) => maximum / candidat <= GRADUATIONS_MAX) ?? PAS.at(-1)
  const nombre = Math.max(1, Math.ceil(maximum / pas))
  return Array.from({ length: nombre + 1 }, (_, i) => i * pas)
}

const RAYON_MIN = 6
const RAYON_MAX = 22

/** Rayon d'un cercle de la carte : sa surface suit le temps d'exposition. */
export function rayonCercle(minutes, maximum) {
  if (maximum <= 0) return RAYON_MIN
  return Math.round(RAYON_MIN + (RAYON_MAX - RAYON_MIN) * Math.sqrt(minutes / maximum))
}
