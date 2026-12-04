// Logique du bloc « Raconte ta session » : appliquer au formulaire les champs
// renvoyés par POST /api/saisie, et dire lesquels ont été remplis.
import { formaterDuree } from '../../../partage/session.js'
import { TEXTES, remplir } from '../../textes.js'

const MINUTES_PAR_JOUR = 1440

function decaler(heure, minutes) {
  const [heures, reste] = heure.split(':').map(Number)
  const total = (((heures * 60 + reste + minutes) % MINUTES_PAR_JOUR) + MINUTES_PAR_JOUR) % MINUTES_PAR_JOUR
  return formaterDuree(total)
}

const reunir = (avant = [], ajout = []) => [...new Set([...avant, ...ajout])]

/**
 * Valeurs du formulaire complétées par les champs reconnus. Les listes sont
 * réunies. Une durée devient une heure de début (avant l'heure de fin) ou une
 * heure de fin (après l'heure de début donnée).
 * @returns {{ valeurs: object, remplis: string[] }} remplis : champs du formulaire modifiés
 */
export function appliquerChamps(valeurs, champs) {
  const { duree_minutes: duree, ...autres } = champs
  const suivantes = { ...valeurs }
  for (const [champ, valeur] of Object.entries(autres)) {
    suivantes[champ] = Array.isArray(valeur) ? reunir(valeurs[champ], valeur) : valeur
  }
  const remplis = Object.keys(autres)

  if (duree && autres.heure_debut && !autres.heure_fin) {
    suivantes.heure_fin = decaler(autres.heure_debut, duree)
    remplis.push('heure_fin')
  } else if (duree && !autres.heure_debut) {
    suivantes.heure_debut = decaler(suivantes.heure_fin, -duree)
    remplis.push('heure_debut')
  }
  return { valeurs: suivantes, remplis }
}

const R = TEXTES.raconte
const S = TEXTES.session

const LIBELLES = {
  ville: S.ville,
  spot: S.spot,
  date_session: S.date,
  heure_debut: S.heure_debut,
  heure_fin: S.heure_fin,
  activite: S.activite,
  baigneurs: S.baigneurs,
  pratiquants_nautiques: S.pratiquants_nautiques,
  bateaux_peche: R.bateaux_peche,
  bateaux_loisir: R.bateaux_loisir,
  bateaux_voile: R.bateaux_voile,
  produits: S.produits,
  produit_autre: S.produit_autre,
  pollutions: S.pollutions,
  symptomes: S.symptomes,
  observations: S.observations,
}

/** Libellé affiché d'un champ du formulaire. */
export const libelleChamp = (champ) => LIBELLES[champ] ?? champ

/** Message affiché après le remplissage. */
export function messageResultat(remplis, source) {
  if (remplis.length === 0) return R.rien
  const message = remplir(R.remplis, { champs: remplis.map(libelleChamp).join(', ') })
  return source === 'regles' ? `${message} ${R.sans_ia}` : message
}
