import { COLONNES_STATISTIQUES, lireSessions } from './_lib/depot-surfrider.js'
import { CACHE_COURT, MESSAGES_HTTP, creerFonction, repondreErreur, repondreJson } from './_lib/http.js'
import { lireFiltreStatistiques } from './_lib/parametres-surfrider.js'
import { calculerStatistiques } from './_lib/statistiques.js'
import { obtenirClient } from './_lib/supabase.js'

async function lireStatistiques(request) {
  const { valide, filtre, erreurs } = lireFiltreStatistiques(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const sessions = await lireSessions(obtenirClient(), filtre, COLONNES_STATISTIQUES)
  return repondreJson(calculerStatistiques(sessions, filtre), 200, CACHE_COURT)
}

export default creerFonction({ GET: lireStatistiques })
