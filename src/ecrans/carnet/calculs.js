// Calculs de « Mon carnet » : bilan d'un surfeur à partir de ses sessions.
// Fonctions pures, sans React.
import { cleDuSpot } from '../surfrider/calculs.js'

const MOIS_AFFICHES = 12

/** Période du bilan : du premier jour du mois d'il y a onze mois jusqu'à aujourd'hui. */
export function periodeDuBilan(aujourdhui) {
  const [annee, mois] = aujourdhui.split('-').map(Number)
  const index = annee * 12 + (mois - 1) - (MOIS_AFFICHES - 1)
  const du = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`
  return { du, au: aujourdhui }
}

function cumuler(groupes, cle, base, minutes) {
  const groupe = groupes.get(cle) ?? { ...base, sessions: 0, minutes: 0 }
  groupe.sessions += 1
  groupe.minutes += minutes
  groupes.set(cle, groupe)
}

/**
 * Bilan des douze derniers mois, dans la même forme que GET /api/statistiques
 * pour réutiliser le graphique de l'Espace Surfrider.
 * @param {object[]} sessions sessions du surfeur (GET /api/sessions)
 * @param {string} aujourdhui date du jour, AAAA-MM-JJ
 */
export function bilanCarnet(sessions, aujourdhui) {
  const periode = periodeDuBilan(aujourdhui)
  const parMois = new Map()
  const parSpot = new Map()
  const parSpotMois = new Map()
  let total = 0
  let minutes = 0

  for (const session of sessions) {
    const { date_session: date, duree_minutes: duree, ville, spot } = session
    if (date < periode.du || date > periode.au) continue
    const mois = date.slice(0, 7)
    const cle = cleDuSpot(session)
    total += 1
    minutes += duree
    cumuler(parMois, mois, { mois }, duree)
    cumuler(parSpot, cle, { ville, spot }, duree)
    cumuler(parSpotMois, `${cle}|${mois}`, { ville, spot, mois }, duree)
  }

  return {
    periode,
    total_sessions: total,
    duree_totale_minutes: minutes,
    par_mois: [...parMois.values()].sort((a, b) => a.mois.localeCompare(b.mois)),
    par_spot: [...parSpot.values()].sort((a, b) => b.sessions - a.sessions),
    par_spot_mois: [...parSpotMois.values()],
  }
}

/** « 08:15:00 » et « 09:45 » → « 08:15 – 09:45 ». */
export function libelleHoraires({ heure_debut: debut, heure_fin: fin }) {
  return `${debut.slice(0, 5)} – ${fin.slice(0, 5)}`
}

/** Codes d'une liste traduits et joints : « Déchets, Mousse ». */
export function libelleCodes(codes, libelles) {
  return codes.map((code) => libelles[code] ?? code).join(', ')
}
