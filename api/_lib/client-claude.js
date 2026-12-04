// Client minimal de l'API Claude, partagé par le conseil (conseil-ia.js) et
// la saisie « Raconte ta session » (saisie-ia.js). Appel avec fetch, sans SDK :
// aucune dépendance de plus.

export const MODELE = 'claude-haiku-5-5'

const URL_API = 'https://api.anthropic.com/v1/messages'
const VERSION_API = '2023-06-01'

/**
 * Envoie un message à Claude et renvoie le texte de sa réponse.
 * Lève une erreur si l'API répond en erreur, refuse ou coupe la réponse.
 * Le message d'erreur ne reprend jamais le texte envoyé.
 * @param {{ cle: string, systeme: string, entree: string, maxTokens: number, envoyer?: typeof fetch }} options
 */
export async function appelerClaude({ cle, systeme, entree, maxTokens, envoyer = fetch }) {
  const reponse = await envoyer(URL_API, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cle, 'anthropic-version': VERSION_API },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: maxTokens,
      // Sans réflexion préalable : tous les jetons vont à la réponse.
      thinking: { type: 'disabled' },
      system: systeme,
      messages: [{ role: 'user', content: entree }],
    }),
  })
  if (!reponse.ok) throw new Error(`API Claude : statut ${reponse.status}`)

  const message = await reponse.json()
  if (message.stop_reason !== 'end_turn') throw new Error(`API Claude : arrêt ${message.stop_reason}`)

  const texte = message.content
    .filter((bloc) => bloc.type === 'text')
    .map((bloc) => bloc.text)
    .join('')
    .trim()
  if (!texte) throw new Error('API Claude : réponse vide')
  return texte
}
