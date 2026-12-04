import { appelerApi } from '../../client-api.js'
import { useChargement } from '../../useChargement.js'

async function chargerSurfrider() {
  const [statistiques, { signalements }] = await Promise.all([
    appelerApi('/api/statistiques'),
    appelerApi('/api/signalements'),
  ])
  return { statistiques, signalements }
}

/**
 * Données de l'Espace Surfrider : statistiques des douze derniers mois et
 * derniers signalements, demandés en parallèle.
 */
export function useDonneesSurfrider() {
  const { donnees, ...etat } = useChargement(chargerSurfrider)
  return { ...etat, ...donnees }
}
