import { MESSAGES_HTTP, creerFonction, repondreErreur, repondreJson } from './_lib/http.js'
import { CACHE_CONDITIONS, chercherConditions, lirePosition } from './_lib/open-meteo.js'

export const MESSAGE_INDISPONIBLE = 'Les conditions sont indisponibles pour le moment. Réessaie dans un instant.'

async function lireConditions(request) {
  const { valide, position, erreurs } = lirePosition(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  try {
    return repondreJson(await chercherConditions(position), 200, CACHE_CONDITIONS)
  } catch (erreur) {
    // Open-Meteo en erreur ou injoignable : ce n'est pas une panne de notre serveur.
    console.error(erreur)
    return repondreErreur(MESSAGE_INDISPONIBLE, 502)
  }
}

export default creerFonction({ GET: lireConditions })
