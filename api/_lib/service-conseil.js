// Déroulé de POST /api/conseil (docs/api.md) : cache, puis API Claude, puis
// moteur de règles. Toute panne de la base ou de l'IA mène au moteur de règles.
import { conseilParRegles, estNiveau } from '../../partage/conseil-regles.js'
import { trouverProduit } from '../../partage/produits.js'
import { MODELE, construireEntree, demanderConseilIa } from './conseil-ia.js'
import { enregistrerConseil, lireConseil } from './depot-conseils.js'

/** Lit le corps de la requête : { valide, produit, niveau } ou { valide: false, erreurs }. */
export function lireDemandeConseil(corps) {
  const produit = trouverProduit(corps?.produit_id)
  const niveau = corps?.niveau
  const erreurs = {}
  if (!produit) erreurs.produit_id = 'Produit inconnu.'
  if (!estNiveau(niveau)) erreurs.niveau = 'Niveau attendu : debutant ou expert.'
  return Object.keys(erreurs).length > 0 ? { valide: false, erreurs } : { valide: true, produit, niveau }
}

async function conseilEnCache(client, produit, niveau) {
  if (!client) return null
  try {
    return await lireConseil(client, produit.id, niveau)
  } catch (erreur) {
    console.error(erreur)
    return null
  }
}

async function conseilDeClaude({ client, cle, produit, niveau, envoyer }) {
  try {
    const texte = await demanderConseilIa({ cle, entree: construireEntree(produit, niveau), envoyer })
    if (client) {
      await enregistrerConseil(client, { produit_id: produit.id, niveau, texte, modele: MODELE }).catch(
        (erreur) => console.error(erreur),
      )
    }
    return texte
  } catch (erreur) {
    console.error(erreur)
    return null
  }
}

/**
 * Conseil pour un produit et un niveau, au format de la réponse de l'API.
 * @param {{ produit: object, niveau: string, cle?: string, client?: object | null, envoyer?: typeof fetch }} options
 */
export async function obtenirConseil({ produit, niveau, cle, client = null, envoyer }) {
  const enCache = await conseilEnCache(client, produit, niveau)
  if (enCache) return { texte: enCache, source: 'ia', en_cache: true }

  if (cle) {
    const texte = await conseilDeClaude({ client, cle, produit, niveau, envoyer })
    if (texte) return { texte, source: 'ia', en_cache: false }
  }
  return { texte: conseilParRegles(produit, niveau), source: 'regles', en_cache: false }
}
