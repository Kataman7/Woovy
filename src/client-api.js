import { TEXTES } from './textes.js'

/** Erreur renvoyée par une route /api (voir docs/api.md). */
export class ErreurApi extends Error {
  constructor(message, statut, champs = {}) {
    super(message)
    this.name = 'ErreurApi'
    this.statut = statut
    this.champs = champs
  }
}

async function lireJson(reponse) {
  try {
    return await reponse.json()
  } catch {
    return {}
  }
}

/**
 * Appelle une route de l'API et renvoie son JSON.
 * @param {string} chemin par exemple « /api/sessions »
 * @param {{ methode?: string, corps?: object, parametres?: Record<string, unknown> }} options
 */
export async function appelerApi(chemin, { methode = 'GET', corps, parametres = {} } = {}) {
  const recherche = new URLSearchParams()
  for (const [cle, valeur] of Object.entries(parametres)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') recherche.set(cle, valeur)
  }
  const suffixe = recherche.size > 0 ? `?${recherche}` : ''

  const options = { method: methode }
  if (corps !== undefined) {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(corps)
  }

  let reponse
  try {
    reponse = await fetch(`${chemin}${suffixe}`, options)
  } catch {
    throw new ErreurApi(TEXTES.appli.erreur, 0)
  }

  const donnees = await lireJson(reponse)
  if (!reponse.ok) {
    throw new ErreurApi(donnees.erreur ?? TEXTES.appli.erreur, reponse.status, donnees.champs)
  }
  return donnees
}
