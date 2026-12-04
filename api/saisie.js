import { MESSAGES_HTTP, creerFonction, lireCorpsJson, repondreErreur, repondreJson } from './_lib/http.js'
import { lireDemandeSaisie, obtenirChamps } from './_lib/service-saisie.js'

async function remplirFormulaire(request) {
  const demande = lireDemandeSaisie(await lireCorpsJson(request))
  if (!demande.valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, demande.erreurs)

  const resultat = await obtenirChamps({ texte: demande.texte, cle: process.env.ANTHROPIC_API_KEY })
  return repondreJson(resultat)
}

export default creerFonction({ POST: remplirFormulaire })
