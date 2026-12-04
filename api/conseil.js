import { MESSAGES_HTTP, creerFonction, lireCorpsJson, repondreErreur, repondreJson } from './_lib/http.js'
import { lireDemandeConseil, obtenirConseil } from './_lib/service-conseil.js'
import { obtenirClient } from './_lib/supabase.js'

/** Client Supabase, ou null sans configuration : le conseil reste possible sans cache. */
function clientOuRien() {
  try {
    return obtenirClient()
  } catch {
    return null
  }
}

async function donnerConseil(request) {
  const demande = lireDemandeConseil(await lireCorpsJson(request))
  if (!demande.valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, demande.erreurs)

  const conseil = await obtenirConseil({
    produit: demande.produit,
    niveau: demande.niveau,
    cle: process.env.ANTHROPIC_API_KEY,
    client: clientOuRien(),
  })
  return repondreJson(conseil)
}

export default creerFonction({ POST: donnerConseil })
