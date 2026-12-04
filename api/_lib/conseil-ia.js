// Conseil de la page produit par l'API Claude (POST /api/conseil, docs/api.md).
import { appelerClaude } from './client-claude.js'

export { MODELE } from './client-claude.js'
export const MAX_TOKENS = 400
export const MAX_ENTREE = 1000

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
export function demanderConseilIa({ cle, entree, envoyer }) {
  return appelerClaude({ cle, systeme: CONSIGNE, entree, maxTokens: MAX_TOKENS, envoyer })
}
