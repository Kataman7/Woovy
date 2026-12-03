import { lireSignalements } from './_lib/depot-surfrider.js'
import { CACHE_COURT, MESSAGES_HTTP, creerFonction, repondreErreur, repondreJson } from './_lib/http.js'
import { lireFiltreSignalements } from './_lib/parametres-surfrider.js'
import { obtenirClient } from './_lib/supabase.js'

async function listerSignalements(request) {
  const { valide, filtre, erreurs } = lireFiltreSignalements(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const signalements = await lireSignalements(obtenirClient(), filtre)
  return repondreJson({ signalements }, 200, CACHE_COURT)
}

export default creerFonction({ GET: listerSignalements })
