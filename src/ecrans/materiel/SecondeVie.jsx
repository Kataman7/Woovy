import { useMemo } from 'react'
import {
  carboneParAnnee,
  criteresReparabilite,
  gestesDurabilite,
  indiceReparabilite,
} from '../../../partage/seconde-vie.js'
import { TEXTES, remplir } from '../../textes.js'

const S = TEXTES.materiel.seconde_vie

/** Indice de durabilité calculé sur la fiche, poids carbone par année d'usage et gestes utiles. */
export default function SecondeVie({ produit }) {
  const { criteres, indice, carbone, gestes } = useMemo(() => {
    const liste = criteresReparabilite(produit)
    return {
      criteres: liste,
      indice: indiceReparabilite(liste),
      carbone: carboneParAnnee(produit),
      gestes: gestesDurabilite(produit),
    }
  }, [produit])

  return (
    <>
      <p>
        <strong>{remplir(S.indice, indice)}</strong>
      </p>
      <meter className="materiel-indice" min={0} max={indice.total} value={indice.remplis} aria-hidden="true" />
      <p className="champ-aide">{S.indice_aide}</p>
      <dl className="materiel-fiche">
        {criteres.map(({ id, rempli, valeurs }) => (
          <div key={id}>
            <dt>{remplir(S.criteres[id], valeurs)}</dt>
            <dd>{rempli ? S.rempli : S.manquant}</dd>
          </div>
        ))}
      </dl>
      {carbone && (
        <>
          <p>{S.carbone}</p>
          <ul className="materiel-liste">
            {carbone.map((ligne) => (
              <li key={ligne.annees}>{remplir(S.carbone_ligne, ligne)}</li>
            ))}
          </ul>
        </>
      )}
      <h4>{S.gestes}</h4>
      <ul className="materiel-liste">
        {gestes.map(({ id, valeurs }) => (
          <li key={id}>{remplir(S.gestes_liste[id], valeurs)}</li>
        ))}
      </ul>
    </>
  )
}
