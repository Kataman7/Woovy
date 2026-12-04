// Conseil de la page produit par l'API Claude (POST /api/conseil, docs/api.md).
// Appel avec fetch, sans SDK : aucune dépendance de plus.

export const MODELE = 'claude-haiku-5-5'
export const MAX_TOKENS = 400
export const MAX_ENTREE = 1000

const URL_API = 'https://api.anthropic.com/v1/messages'
const VERSION_API = '2023-06-01'

const PUBLIC = {
  debutant: 'un surfeur débutant, qui découvre ce type de produit',
  expert: 'un surfeur expérimenté, qui connaît déjà ce type de produit',
}

const CONSIGNE =
  "Tu conseilles les surfeurs de l'association Surfrider sur un produit Decathlon. " +
  'Réponds en français, en tutoyant, en trois ou quatre phrases, sans titre ni liste. ' +
  "Appuie-toi uniquement sur la fiche fournie et dis comment s'en servir autour d'une session de surf."

const ligne = (libelle, valeur) => (valeur ? `${libelle} : ${valeur}` : null)

/** Texte envoyé à Claude, construit depuis le catalogue et limité à MAX_ENTREE caractères. */
export function construireEntree(produit, niveau) {
  const niveauPratique = produit.caracteristiques.find((c) => c.libelle === 'niveau de pratique')
  const lignes = [
    `Conseil pour ${PUBLIC[niveau]}.`,
    ligne('Produit', produit.nature),
    ligne('Usage en surf', produit.usage_surf),
    ligne('Niveau de pratique', niveauPratique?.valeurs.join(', ')),
    ligne('Points forts', produit.atouts.map((atout) => atout.titre).join(', ')),
    ligne('Entretien', produit.entretien.conseils),
    ligne('Stockage', produit.entretien.stockage),
    ligne('Restriction', produit.entretien.restriction),
    ligne('Présentation', produit.accroche),
  ]
  return lignes.filter(Boolean).join('\n').slice(0, MAX_ENTREE)
}

/**
 * Demande le conseil à Claude et renvoie son texte.
 * Lève une erreur si l'API répond en erreur, refuse ou coupe la réponse.
 */
export async function demanderConseilIa({ cle, entree, envoyer = fetch }) {
  const reponse = await envoyer(URL_API, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cle, 'anthropic-version': VERSION_API },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: MAX_TOKENS,
      // Sans réflexion préalable : les 400 jetons vont tous à la réponse.
      thinking: { type: 'disabled' },
      system: CONSIGNE,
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
