import { useEffect, useState } from 'react'
import { appelerApi } from '../../client-api.js'

/**
 * Données de l'Espace Surfrider : statistiques des douze derniers mois et
 * derniers signalements, demandés en parallèle.
 */
export function useDonneesSurfrider() {
  const [essai, setEssai] = useState(0)
  const [etat, setEtat] = useState({ phase: 'chargement' })

  useEffect(() => {
    let annule = false
    const charger = async () => {
      try {
        const [statistiques, { signalements }] = await Promise.all([
          appelerApi('/api/statistiques'),
          appelerApi('/api/signalements'),
        ])
        if (!annule) setEtat({ phase: 'pret', statistiques, signalements })
      } catch (erreur) {
        if (!annule) setEtat({ phase: 'erreur', message: erreur.message })
      }
    }
    // charger() gère lui-même ses erreurs : rien à attendre ici.
    void charger()
    return () => {
      annule = true
    }
  }, [essai])

  const recharger = () => {
    setEtat({ phase: 'chargement' })
    setEssai((precedent) => precedent + 1)
  }

  return { ...etat, recharger }
}
