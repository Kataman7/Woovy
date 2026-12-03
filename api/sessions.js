import { validerSession } from '../partage/session.js'
import { enregistrerSession } from './_lib/depot-sessions.js'
import { MESSAGES_HTTP, creerFonction, lireCorpsJson, repondreErreur, repondreJson } from './_lib/http.js'
import { obtenirClient } from './_lib/supabase.js'

async function creerSession(request) {
  const { valide, session, erreurs } = validerSession(await lireCorpsJson(request))
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const enregistree = await enregistrerSession(obtenirClient(), session)
  return repondreJson({ session: enregistree }, 201)
}

export default creerFonction({ POST: creerSession })
