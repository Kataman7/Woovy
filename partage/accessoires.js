// Accessoires conseillés autour d'un produit, selon les conditions du spot.
// L'usage du produit se lit dans sa fiche (caractéristiques, entretien), jamais dans
// son nom. Ce sont des familles d'accessoires : ni référence ni prix inventés.

// Heure approximative du coucher du soleil sur la côte atlantique, de janvier à décembre.
const COUCHER_DU_SOLEIL = [17, 18, 19, 20, 21, 22, 22, 21, 20, 19, 18, 17]
// Durée d'une session avec le trajet du retour, en heures.
const DUREE_SORTIE_H = 2

const SEUILS = { air_froid_c: 12, air_frais_c: 15, eau_froide_c: 15, eau_fraiche_c: 16, vent_fort_noeuds: 20 }
const LAVAGE_REGEX = /température maximale de lavage/i
const SALIN_REGEX = /salin/i
const ECLAIRAGE_REGEX = /livré avec[\s\S]*éclairage/i

const valeurDe = (produit, libelle) =>
  produit.caracteristiques.find((caracteristique) => caracteristique.libelle === libelle)?.valeurs[0] ?? null

const nombreDans = (texte) => (texte === null ? null : Number.parseFloat(texte.replace(',', '.')))

/** Vrai si la fiche d'entretien mentionne un milieu salin. */
export function estExposeAuSel({ conseils, stockage }) {
  return Boolean((conseils && SALIN_REGEX.test(conseils)) || (stockage && SALIN_REGEX.test(stockage)))
}

/** Usage du produit déduit de sa fiche. */
export function usageDe(produit) {
  const { symboles = [] } = produit.entretien
  return {
    roule: valeurDe(produit, 'taille de roue') !== null,
    charge_kg: nombreDans(valeurDe(produit, 'charge maximale')),
    lavable: symboles.some((symbole) => LAVAGE_REGEX.test(symbole)),
    sel: estExposeAuSel(produit.entretien),
    eclairage_fourni: produit.details.some(({ texte }) => ECLAIRAGE_REGEX.test(texte)),
  }
}

const sous = (valeur, seuil) => valeur !== null && valeur !== undefined && valeur < seuil
const auMoins = (valeur, seuil) => valeur !== null && valeur !== undefined && valeur >= seuil

/** Codes météo de pluie, d'averses ou d'orage (codes OMM d'Open-Meteo). */
export const estPluvieux = (code) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95

/** Heure approximative du coucher du soleil le jour de « 2026-12-04T16:00 » : 17. */
export const coucherDe = (heure) => COUCHER_DU_SOLEIL[Number(heure.slice(5, 7)) - 1]

/** Vrai si la sortie commencée à cette heure finit après le coucher du soleil. */
export const finitDeNuit = (heure) => Number(heure.slice(11, 13)) + DUREE_SORTIE_H >= coucherDe(heure)

// Chaque règle : quand elle s'applique et les valeurs citées dans son « pourquoi ».
// `m` vaut null quand les conditions du spot ne sont pas connues.
const REGLES = [
  { id: 'porte_planche', si: (u) => u.roule && u.charge_kg !== null, valeurs: (u) => ({ charge: u.charge_kg }) },
  { id: 'antivol', si: (u) => u.roule },
  {
    id: 'eclairage',
    si: (u, m) => u.roule && !u.eclairage_fourni && m !== null && finitDeNuit(m.heure),
    valeurs: (u, m) => ({ heure: coucherDe(m.heure) }),
  },
  {
    id: 'eclairage_fourni',
    si: (u, m) => u.roule && u.eclairage_fourni && m !== null && finitDeNuit(m.heure),
    valeurs: (u, m) => ({ heure: coucherDe(m.heure) }),
  },
  { id: 'garde_boue', si: (u, m) => u.roule && m !== null && estPluvieux(m.code_meteo) },
  {
    id: 'gants',
    si: (u, m) => u.roule && m !== null && (sous(m.air_c, SEUILS.air_froid_c) || auMoins(m.vent_noeuds, SEUILS.vent_fort_noeuds)),
    valeurs: (u, m) => ({ air: m.air_c, vent: m.vent_noeuds }),
  },
  { id: 'anti_corrosion', si: (u) => u.sel },
  {
    id: 'chaussons',
    si: (u, m) => u.lavable && m !== null && sous(m.eau_c, SEUILS.eau_froide_c),
    valeurs: (u, m) => ({ eau: m.eau_c }),
  },
  {
    id: 'poncho',
    si: (u, m) => u.lavable && m !== null && (sous(m.air_c, SEUILS.air_frais_c) || sous(m.eau_c, SEUILS.eau_fraiche_c)),
    valeurs: (u, m) => ({ air: m.air_c, eau: m.eau_c }),
  },
  { id: 'sac_etanche', si: (u) => u.lavable },
]

/**
 * Accessoires conseillés : [{ id, valeurs }], dans l'ordre des règles.
 * `conditions` est la partie « actuel » de GET /api/conditions, ou null.
 */
export function accessoiresDe(produit, conditions) {
  const usage = usageDe(produit)
  const resultat = []
  for (const regle of REGLES) {
    if (regle.si(usage, conditions)) {
      resultat.push({ id: regle.id, valeurs: regle.valeurs ? regle.valeurs(usage, conditions) : {} })
    }
  }
  return resultat
}
