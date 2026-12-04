// Règles d'une session, utilisées par le formulaire (src/) et par l'API (api/).
// Référence : docs/api.md. Textes : docs/textes.md.

export const ACTIVITES = [
  'surf',
  'kitesurf',
  'bodyboard',
  'paddle',
  'planche_a_voile',
  'nage',
  'autre',
]

export const PRODUITS = [
  'creme_solaire',
  'parfum_deodorant',
  'creme_hydratante',
  'maquillage',
  'essence',
  'cigarette',
  'engrais_pesticides',
  'peintures',
  'autre',
]

export const POLLUTIONS = [
  'dechets',
  'hydrocarbures',
  'mousse',
  'eau_coloree',
  'odeur',
  'algues',
]

export const SYMPTOMES = ['otite', 'gastro', 'irritation_peau', 'irritation_yeux']

// Compteurs de fréquentation et leur valeur maximale.
export const COMPTEURS = {
  baigneurs: 9999,
  pratiquants_nautiques: 9999,
  bateaux_peche: 999,
  bateaux_loisir: 999,
  bateaux_voile: 999,
}

export const MESSAGES = {
  requis: 'Oups, il manque ce champ.',
  pseudo: 'Ton pseudo doit faire entre 2 et 30 caractères.',
  texte_long: 'Ce texte est trop long.',
  date: 'Écris la date au format AAAA-MM-JJ.',
  date_future: 'La date ne peut pas être dans le futur.',
  heure: "Écris l'heure au format HH:MM.",
  duree: "L'heure de fin doit être différente de celle de début.",
  entier: 'Entre un nombre entier positif.',
  choix: "Ce choix n'existe pas.",
  coordonnee: "Cette coordonnée n'est pas valide.",
}

const FUSEAU = 'Europe/Paris'
const MINUTES_PAR_JOUR = 1440
const FORMAT_HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/
const FORMAT_DATE = /^\d{4}-\d{2}-\d{2}$/

function enMinutes(heure) {
  const morceaux = FORMAT_HEURE.exec(heure)
  return morceaux ? Number(morceaux[1]) * 60 + Number(morceaux[2]) : null
}

/**
 * Durée entre deux heures « HH:MM ». Une fin avant le début signifie un passage
 * de minuit. Renvoie null si une heure est invalide.
 */
export function calculerDureeMinutes(heureDebut, heureFin) {
  const debut = enMinutes(heureDebut)
  const fin = enMinutes(heureFin)
  if (debut === null || fin === null) return null
  return (fin - debut + MINUTES_PAR_JOUR) % MINUTES_PAR_JOUR
}

/** 95 → « 01:35 » (format hh:mm de la fiche Surfrider). */
export function formaterDuree(minutes) {
  const heures = String(Math.floor(minutes / 60)).padStart(2, '0')
  const reste = String(minutes % 60).padStart(2, '0')
  return `${heures}:${reste}`
}

const ok = (valeur) => ({ valeur })
const refus = (erreur) => ({ erreur })
const estVide = (valeur) => valeur === undefined || valeur === null || valeur === ''
const enTexte = (valeur) => (typeof valeur === 'string' ? valeur.trim() : '')

function texteObligatoire(champ, longueurMax) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return refus(MESSAGES.requis)
    return texte.length > longueurMax ? refus(MESSAGES.texte_long) : ok(texte)
  }
}

function texteFacultatif(champ, longueurMax) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return ok(null)
    return texte.length > longueurMax ? refus(MESSAGES.texte_long) : ok(texte)
  }
}

// Longueur maximale du récit de « Raconte ta session » (POST /api/saisie).
export const MAX_RECIT = 500

export const LIMITE_CARNET = { defaut: 50, max: 200 }

/**
 * Valide les paramètres de lecture d'un carnet (GET /api/sessions).
 * @returns {{ valide: boolean, filtre: { pseudo: string, limite: number }|null, erreurs: Record<string, string> }}
 */
export function validerFiltreCarnet(brut) {
  const erreurs = {}
  const resultatPseudo = pseudo(brut)
  if (resultatPseudo.erreur) erreurs.pseudo = resultatPseudo.erreur

  const limite = estVide(brut.limite) ? LIMITE_CARNET.defaut : Number(brut.limite)
  if (!Number.isInteger(limite) || limite < 1 || limite > LIMITE_CARNET.max) erreurs.limite = MESSAGES.entier

  const valide = Object.keys(erreurs).length === 0
  return { valide, filtre: valide ? { pseudo: resultatPseudo.valeur, limite } : null, erreurs }
}

function pseudo(brut) {
  const texte = enTexte(brut.pseudo).toLowerCase()
  if (texte === '') return refus(MESSAGES.requis)
  return texte.length < 2 || texte.length > 30 ? refus(MESSAGES.pseudo) : ok(texte)
}

function coordonnee(champ, borne) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(null)
    const valide = typeof valeur === 'number' && Math.abs(valeur) <= borne
    return valide ? ok(valeur) : refus(MESSAGES.coordonnee)
  }
}

/** « 2026-02-30 » est au bon format mais n'existe pas : seule une vraie date passe. */
export function estUneVraieDate(texte) {
  if (!FORMAT_DATE.test(texte)) return false
  const date = new Date(`${texte}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(texte)
}

const FORMAT_DATE_PARIS = new Intl.DateTimeFormat('fr-FR', {
  timeZone: FUSEAU,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** Date du jour à Paris (AAAA-MM-JJ), quel que soit le fuseau de la machine. */
export function dateDuJourParis(maintenant = new Date()) {
  let annee = ''
  let mois = ''
  let jour = ''
  for (const { type, value } of FORMAT_DATE_PARIS.formatToParts(maintenant)) {
    if (type === 'year') annee = value
    else if (type === 'month') mois = value
    else if (type === 'day') jour = value
  }
  return `${annee}-${mois}-${jour}`
}

function dateSession(brut, { maintenant }) {
  const texte = enTexte(brut.date_session)
  if (texte === '') return refus(MESSAGES.requis)
  if (!estUneVraieDate(texte)) return refus(MESSAGES.date)
  return texte > dateDuJourParis(maintenant) ? refus(MESSAGES.date_future) : ok(texte)
}

function heure(champ) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return refus(MESSAGES.requis)
    return FORMAT_HEURE.test(texte) ? ok(texte) : refus(MESSAGES.heure)
  }
}

function compteur(champ) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(0)
    const nombre = typeof valeur === 'string' ? Number(valeur) : valeur
    const valide = Number.isInteger(nombre) && nombre >= 0 && nombre <= COMPTEURS[champ]
    return valide ? ok(nombre) : refus(MESSAGES.entier)
  }
}

function choix(champ, permis, parDefaut) {
  const autorises = new Set(permis)
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(parDefaut)
    return autorises.has(valeur) ? ok(valeur) : refus(MESSAGES.choix)
  }
}

function listeDeChoix(champ, permis) {
  const autorises = new Set(permis)
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok([])
    const valide = Array.isArray(valeur) && valeur.every((code) => autorises.has(code))
    return valide ? ok([...new Set(valeur)]) : refus(MESSAGES.choix)
  }
}

const VALIDER_PRODUIT_AUTRE = texteObligatoire('produit_autre', 80)

function produitAutre(brut) {
  const autreCoche = Array.isArray(brut.produits) && brut.produits.includes('autre')
  return autreCoche ? VALIDER_PRODUIT_AUTRE(brut) : ok(null)
}

// Une règle par champ, dans l'ordre des colonnes de la base.
const REGLES = {
  pseudo,
  ville: texteObligatoire('ville', 80),
  spot: texteObligatoire('spot', 80),
  latitude: coordonnee('latitude', 90),
  longitude: coordonnee('longitude', 180),
  date_session: dateSession,
  heure_debut: heure('heure_debut'),
  heure_fin: heure('heure_fin'),
  activite: choix('activite', ACTIVITES, 'surf'),
  ...Object.fromEntries(Object.keys(COMPTEURS).map((champ) => [champ, compteur(champ)])),
  produits: listeDeChoix('produits', PRODUITS),
  produit_autre: produitAutre,
  pollutions: listeDeChoix('pollutions', POLLUTIONS),
  symptomes: listeDeChoix('symptomes', SYMPTOMES),
  observations: texteFacultatif('observations', 500),
}

// Champs qu'un texte libre peut remplir (POST /api/saisie) : ni le pseudo,
// propre au surfeur, ni les coordonnées, tirées du spot. Plus la durée, que le
// formulaire convertit en heure de début.
const REGLES_PARTIELLES = {
  ...Object.fromEntries(
    Object.entries(REGLES).filter(([champ]) => !['pseudo', 'latitude', 'longitude'].includes(champ)),
  ),
  duree_minutes: (brut) => {
    const valeur = brut.duree_minutes
    const valide = Number.isInteger(valeur) && valeur > 0 && valeur < MINUTES_PAR_JOUR
    return valide ? ok(valeur) : refus(MESSAGES.entier)
  },
}

export const CHAMPS_PARTIELS = Object.freeze(Object.keys(REGLES_PARTIELLES))

/**
 * Garde, parmi les champs fournis, ceux qui passent leur validation : un champ
 * inconnu, vide ou invalide est retiré, sans erreur.
 * @param {object} brut champs proposés (par l'IA ou par le repli sans IA)
 * @param {{ maintenant?: Date }} options comme pour validerSession
 * @returns {Record<string, unknown>} champs nettoyés
 */
export function validerChampsPartiels(brut, options = {}) {
  const source = brut !== null && typeof brut === 'object' && !Array.isArray(brut) ? brut : {}
  const champs = {}
  for (const [champ, regle] of Object.entries(REGLES_PARTIELLES)) {
    if (estVide(source[champ])) continue
    const resultat = regle(source, options)
    const valeur = resultat.valeur
    const rempli = !estVide(valeur) && !(Array.isArray(valeur) && valeur.length === 0)
    if (!resultat.erreur && rempli) champs[champ] = valeur
  }
  return champs
}

/**
 * Valide et nettoie une session saisie.
 * @param {object} brut données du formulaire ou corps de la requête
 * @param {{ maintenant?: Date }} options maintenant : instant de référence pour
 *   refuser une date future (date du jour à Europe/Paris), l'heure courante par défaut
 * @returns {{ valide: boolean, session: object|null, erreurs: Record<string, string> }}
 */
export function validerSession(brut, options = {}) {
  const source = brut !== null && typeof brut === 'object' ? brut : {}
  const session = {}
  const erreurs = {}

  for (const [champ, regle] of Object.entries(REGLES)) {
    const resultat = regle(source, options)
    if (resultat.erreur) erreurs[champ] = resultat.erreur
    else session[champ] = resultat.valeur
  }

  const duree = calculerDureeMinutes(session.heure_debut, session.heure_fin)
  if (duree === 0) erreurs.heure_fin = MESSAGES.duree
  session.duree_minutes = duree

  const valide = Object.keys(erreurs).length === 0
  return { valide, session: valide ? session : null, erreurs }
}
