// Outils communs aux fonctions de api/ : réponses JSON et erreurs de docs/api.md.

export const MESSAGES_HTTP = {
  invalide: 'Certains champs sont invalides.',
  methode: 'Méthode non prise en charge.',
  interne: 'Erreur du serveur. Réessaie dans un instant.',
}

// Données agrégées : une minute de cache sur le CDN suffit à absorber les visites
// répétées, sans trop retarder une session qui vient d'être enregistrée.
export const CACHE_COURT = { 'Cache-Control': 'public, s-maxage=60' }

export function repondreJson(corps, statut = 200, entetes = {}) {
  return Response.json(corps, { status: statut, headers: entetes })
}

export function repondreErreur(message, statut, champs) {
  return repondreJson(champs ? { erreur: message, champs } : { erreur: message }, statut)
}

/** Corps JSON de la requête, ou null s'il est absent ou illisible. */
export async function lireCorpsJson(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}

/**
 * Fabrique une fonction Vercel à partir d'un gestionnaire par méthode HTTP.
 * Répond 405 pour une méthode absente et 500 si un gestionnaire échoue.
 * @param {Record<string, (request: Request) => Promise<Response>>} parMethode
 */
export function creerFonction(parMethode) {
  const permises = Object.keys(parMethode).join(', ')

  return {
    async fetch(request) {
      const gestionnaire = parMethode[request.method]
      if (!gestionnaire) {
        return repondreJson({ erreur: MESSAGES_HTTP.methode }, 405, { Allow: permises })
      }
      try {
        return await gestionnaire(request)
      } catch (erreur) {
        console.error(erreur)
        return repondreErreur(MESSAGES_HTTP.interne, 500)
      }
    },
  }
}
