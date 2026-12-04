// Données et calculs de la page « Légèreté » (défi Red Bull : limite 300 Mo).
// Les mesures reflètent le relevé archivé dans docs/memoire.md.

export const LIMITE_MEMOIRE_MO = 300

// Mesuré sur dist/assets/index-*.js après « npm run build ».
export const SOCLE_JS_GZIP_KO = 75.2

export const TECHNIQUES_LEGERETE = Object.freeze([
  {
    id: 'lazy-ecrans',
    titre: 'Chargement à la demande de chaque écran',
    detail:
      'Chaque écran (Ma session, Espace Surfrider, Conditions, Mon carnet, Mon matériel, Légèreté) est découpé via React.lazy : seul le code de l’écran affiché est chargé en mémoire.',
    fichier: 'src/App.jsx',
  },
  {
    id: 'lazy-leaflet',
    titre: 'Carte Leaflet isolée et détruite au démontage',
    detail:
      'Leaflet (43,8 Ko gzip) et sa feuille de style (6,4 Ko gzip) ne sont téléchargés qu’à l’ouverture de l’Espace Surfrider, puis l’instance de carte est libérée avec carte.remove() en quittant l’écran.',
    fichier: 'src/ecrans/EspaceSurfrider.jsx · src/ecrans/surfrider/CarteSpots.jsx',
  },
  {
    id: 'svg-maison',
    titre: 'Graphique d’exposition en SVG maison',
    detail:
      'Aucune bibliothèque de graphiques : le diagramme mensuel pèse 1,4 Ko gzip et est lui aussi chargé en différé.',
    fichier: 'src/ecrans/surfrider/GraphiqueExposition.jsx',
  },
  {
    id: 'nettoyage-observateurs',
    titre: 'Libération systématique des écouteurs, observateurs et voix',
    detail:
      'L’écouteur hashchange, le ResizeObserver du graphique et la synthèse vocale sont nettoyés au démontage pour empêcher toute fuite mémoire.',
    fichier: 'src/navigation.js · src/ecrans/surfrider/useLargeur.js · src/ecrans/materiel/useLectureVocale.js',
  },
  {
    id: 'api-bornee',
    titre: 'Requêtes serveur bornées et colonnes ciblées',
    detail:
      'Les routes /api ne lisent que les colonnes utiles, paginent la base par tranches de 1 000 lignes, limitent les signalements à 50 et réutilisent un client Supabase unique.',
    fichier: 'api/_lib/depot-surfrider.js · api/_lib/supabase.js',
  },
  {
    id: 'dependances-sobres',
    titre: 'Dépendances minimales et CSS natif',
    detail:
      'Seulement 4 dépendances runtime, zéro framework CSS ni pack d’icônes lourd : tout le style repose sur des variables CSS (2,9 Ko gzip).',
    fichier: 'package.json · src/theme.css',
  },
])

// Tailles gzip issues de « npm run build » ; memoireMo est renseigné depuis le
// gestionnaire de tâches Chrome (Maj+Échap) dans docs/memoire.md (null tant que non mesuré).
export const MESURES_MEMOIRE = Object.freeze([
  { id: 'session', ecran: 'Ma session', memoireMo: null, chunkGzipKo: 4.8 },
  { id: 'surfrider', ecran: 'Espace Surfrider (avec carte Leaflet + SVG)', memoireMo: null, chunkGzipKo: 53.1 },
  { id: 'conditions', ecran: 'Conditions', memoireMo: null, chunkGzipKo: 2.1 },
  { id: 'carnet', ecran: 'Mon carnet', memoireMo: null, chunkGzipKo: 1.9 },
  { id: 'materiel', ecran: 'Mon matériel', memoireMo: null, chunkGzipKo: 11.8 },
  { id: 'legerete', ecran: 'Légèreté', memoireMo: null, chunkGzipKo: 1.9 },
])

const FORMAT_UNE_DECIMALE = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** Plus forte empreinte mémoire Chrome relevée, ou null si aucune mesure n'est saisie. */
export function picMemoireMo(mesures) {
  const releves = mesures.map(({ memoireMo }) => memoireMo).filter((valeur) => typeof valeur === 'number')
  return releves.length > 0 ? Math.max(...releves) : null
}

/** Part du budget mémoire (en %), bornée entre 0 et 100. */
export function pourcentageBudget(mo, limite = LIMITE_MEMOIRE_MO) {
  if (typeof mo !== 'number' || limite <= 0 || mo <= 0) return 0
  return Math.min(100, Math.round((mo / limite) * 1000) / 10)
}

export function formaterMo(mo) {
  return `${FORMAT_UNE_DECIMALE.format(mo)} Mo`
}

export function formaterKo(ko) {
  return `${FORMAT_UNE_DECIMALE.format(ko)} Ko`
}
