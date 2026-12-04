import { useId } from 'react'
import { formaterPrix, remiseDe } from '../../../partage/produits.js'
import { TEXTES } from '../../textes.js'

const T = TEXTES.materiel

function Prix({ taille }) {
  const remise = remiseDe(taille)
  return (
    <div className="materiel-prix">
      <p>
        <strong>{formaterPrix(taille.prix)}</strong>
        {remise !== null && ` −${remise} % (${T.au_lieu_de} ${formaterPrix(taille.prix_precedent)})`}
      </p>
      {taille.quantite_lot > 1 && (
        <p>{`${T.lot_de} ${taille.quantite_lot} · ${formaterPrix(taille.prix_unitaire)} ${T.unite}`}</p>
      )}
      <p className={taille.disponible ? 'materiel-stock' : 'materiel-stock est-absent'}>
        {taille.disponible ? T.en_stock : T.en_rupture}
      </p>
    </div>
  )
}

/** Choix de la couleur (s'il y en a plusieurs) et de la taille, avec le prix correspondant. */
export default function Choix({ produit, choix, onChoix }) {
  const id = useId()
  const variante = produit.variantes[choix.variante]
  const taille = variante.tailles.find((candidate) => candidate.taille === choix.taille)

  return (
    <div className="formulaire">
      {produit.variantes.length > 1 && (
        <fieldset className="cases">
          <legend>{T.couleur}</legend>
          {produit.variantes.map((candidate, rang) => (
            <label key={candidate.libelle}>
              <input
                type="radio"
                name={`${id}-couleur`}
                checked={rang === choix.variante}
                onChange={() => onChoix({ variante: rang })}
              />
              {candidate.disponible ? candidate.couleur.nom : `${candidate.couleur.nom} (${T.indisponible})`}
            </label>
          ))}
        </fieldset>
      )}
      <fieldset className="cases">
        <legend>{T.taille}</legend>
        {variante.tailles.map((candidate) => (
          <label key={candidate.taille}>
            <input
              type="radio"
              name={`${id}-taille`}
              checked={candidate.taille === choix.taille}
              onChange={() => onChoix({ taille: candidate.taille })}
            />
            {candidate.disponible ? candidate.taille : `${candidate.taille} (${T.indisponible})`}
          </label>
        ))}
      </fieldset>
      <Prix taille={taille} />
      <p className="intro">{`${T.composition} : ${variante.composition}`}</p>
    </div>
  )
}
