import { validerFiltreCarnet, validerSession } from '../partage/session.js'
import { enregistrerSession, listerSessions } from './_lib/depot-sessions.js'
import { MESSAGES_HTTP, creerFonction, lireCorpsJson, repondreErreur, repondreJson } from './_lib/http.js'
import { obtenirClient } from './_lib/supabase.js'

async function creerSession(request) {
  const { valide, session, erreurs } = validerSession(await lireCorpsJson(request))
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const enregistree = await enregistrerSession(obtenirClient(), session)
  return repondreJson({ session: enregistree }, 201)
}

async function lireCarnet(request) {
  const parametres = Object.fromEntries(new URL(request.url).searchParams)
  const { valide, filtre, erreurs } = validerFiltreCarnet(parametres)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const sessions = await listerSessions(obtenirClient(), filtre)
  return repondreJson({ sessions })
}

export default creerFonction({ GET: lireCarnet, POST: creerSession })
