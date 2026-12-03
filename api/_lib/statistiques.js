// Calcul des statistiques de GET /api/statistiques (docs/api.md), à partir des
// sessions lues en base. Fonction pure : aucun accès réseau.
import { COMPTEURS } from '../../partage/session.js'

const comparerTexte = (a, b) => a.localeCompare(b, 'fr')

/** Ajoute une session à l'entrée « cle » d'un regroupement, créée au besoin. */
function cumuler(groupes, cle, creer, minutes) {
  let entree = groupes.get(cle)
  if (!entree) {
    entree = { ...creer(), sessions: 0, minutes: 0 }
    groupes.set(cle, entree)
  }
  entree.sessions += 1
  entree.minutes += minutes
  return entree
}

function compterCodes(compteur, codes) {
  for (const code of codes) compteur.set(code, (compteur.get(code) ?? 0) + 1)
}

const parSessionsPuisNom = (nom) => (a, b) =>
  b.sessions - a.sessions || b.minutes - a.minutes || comparerTexte(nom(a), nom(b))

function codesTries(compteur) {
  return [...compteur]
    .map(([code, sessions]) => ({ code, sessions }))
    .sort((a, b) => b.sessions - a.sessions || comparerTexte(a.code, b.code))
}

const arrondir = (valeur, decimales) => {
  const facteur = 10 ** decimales
  return Math.round(valeur * facteur) / facteur
}

/**
 * @param {Array<object>} sessions lignes de la table « sessions »
 * @param {{ du: string, au: string }} periode
 */
export function calculerStatistiques(sessions, periode) {
  const surfeurs = new Set()
  const parMois = new Map()
  const parSpot = new Map()
  const parSpotMois = new Map()
  const produits = new Map()
  const pollutions = new Map()
  const frequentation = Object.fromEntries(Object.keys(COMPTEURS).map((cle) => [cle, 0]))
  let dureeTotale = 0

  for (const session of sessions) {
    const { ville, spot, duree_minutes: minutes } = session
    const mois = session.date_session.slice(0, 7)
    const cleSpot = JSON.stringify([ville, spot])

    surfeurs.add(session.pseudo)
    dureeTotale += minutes
    cumuler(parMois, mois, () => ({ mois }), minutes)
    cumuler(parSpotMois, `${cleSpot}${mois}`, () => ({ ville, spot, mois }), minutes)
    const entreeSpot = cumuler(parSpot, cleSpot, () => ({ ville, spot, latitude: null, longitude: null }), minutes)
    if (entreeSpot.latitude === null && session.latitude != null && session.longitude != null) {
      entreeSpot.latitude = session.latitude
      entreeSpot.longitude = session.longitude
    }
    compterCodes(produits, session.produits)
    compterCodes(pollutions, session.pollutions)
    for (const cle of Object.keys(frequentation)) frequentation[cle] += session[cle]
  }

  const total = sessions.length
  const moyenne = (somme, decimales) => (total === 0 ? 0 : arrondir(somme / total, decimales))
  const libelleSpot = ({ ville, spot }) => `${ville} ${spot}`

  return {
    periode: { du: periode.du, au: periode.au },
    total_sessions: total,
    surfeurs: surfeurs.size,
    duree_totale_minutes: dureeTotale,
    duree_moyenne_minutes: moyenne(dureeTotale, 0),
    par_mois: [...parMois.values()].sort((a, b) => comparerTexte(a.mois, b.mois)),
    par_spot: [...parSpot.values()].sort(parSessionsPuisNom(libelleSpot)),
    par_spot_mois: [...parSpotMois.values()].sort(
      (a, b) => comparerTexte(a.ville, b.ville) || comparerTexte(a.spot, b.spot) || comparerTexte(a.mois, b.mois),
    ),
    produits: codesTries(produits),
    pollutions: codesTries(pollutions),
    frequentation_moyenne: Object.fromEntries(
      Object.entries(frequentation).map(([cle, somme]) => [cle, moyenne(somme, 1)]),
    ),
  }
}
