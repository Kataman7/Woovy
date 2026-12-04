import { appelerApi } from '../../client-api.js'

/** Conditions d'un spot (GET /api/conditions). Fonction stable, pour useChargement. */
export const chargerConditions = ({ latitude, longitude }) =>
  appelerApi('/api/conditions', { parametres: { latitude, longitude } })
