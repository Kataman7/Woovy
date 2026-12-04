import { useEffect, useState } from 'react'

/**
 * Charge des données depuis l'API et suit la phase : « chargement », « erreur » ou « pret ».
 * `charger` doit être une fonction stable (définie hors du composant) ; elle reçoit
 * `parametre` et le chargement recommence quand celui-ci change.
 */
export function useChargement(charger, parametre) {
  const [essai, setEssai] = useState(0)
  const [etat, setEtat] = useState({ phase: 'chargement', pour: parametre })

  useEffect(() => {
    let annule = false
    const lancer = async () => {
      try {
        const donnees = await charger(parametre)
        if (!annule) setEtat({ phase: 'pret', pour: parametre, donnees })
      } catch (erreur) {
        if (!annule) setEtat({ phase: 'erreur', pour: parametre, message: erreur.message })
      }
    }
    // lancer() gère lui-même ses erreurs : rien à attendre ici.
    void lancer()
    return () => {
      annule = true
    }
  }, [charger, parametre, essai])

  const recharger = () => {
    setEtat({ phase: 'chargement', pour: parametre })
    setEssai((precedent) => precedent + 1)
  }

  // Le paramètre vient de changer : les données affichées sont celles de l'ancien.
  if (etat.pour !== parametre) return { phase: 'chargement', recharger }
  return { phase: etat.phase, donnees: etat.donnees, message: etat.message, recharger }
}
