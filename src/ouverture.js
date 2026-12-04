// Écran d'ouverture (design Brandak) : montré une seule fois, à la première visite.

export const CLE_OUVERTURE = 'woovy.ouverture'
export const DUREE_OUVERTURE_MS = 1200

/** Vrai tant que l'écran d'ouverture n'a jamais été vu sur cet appareil. */
export function ouvertureAMontrer(stockage) {
  try {
    return stockage.getItem(CLE_OUVERTURE) === null
  } catch {
    // Stockage refusé (navigation privée) : on ne bloque pas l'accès à l'appli.
    return false
  }
}

export function retenirOuverture(stockage) {
  try {
    stockage.setItem(CLE_OUVERTURE, 'vue')
  } catch {
    // Stockage refusé : l'écran reviendra à la prochaine visite, sans gêne.
  }
}
