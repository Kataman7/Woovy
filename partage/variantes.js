// Lecture des variantes d'un produit, partagée par la page produit et ses blocs.

/** Toutes les tailles du produit, toutes couleurs confondues. */
export const taillesDe = (produit) => produit.variantes.flatMap((variante) => variante.tailles)
