import { useCallback } from 'react'
import { useChargement } from '../../useChargement.js'
import { demanderConseil } from './conseil.js'

/**
 * Conseil du produit pour le niveau choisi : { phase, donnees, message, recharger }.
 * Sans niveau, aucune requête ne part et `donnees` reste null.
 */
export function useConseil(produitId, niveau) {
  const charger = useCallback((choisi) => demanderConseil(produitId, choisi), [produitId])
  return useChargement(charger, niveau)
}
