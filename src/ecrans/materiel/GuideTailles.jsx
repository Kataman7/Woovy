import { useMemo, useState } from 'react'
import { guideTailles, recommanderTaille } from '../../../partage/guide-tailles.js'
import Champ from '../../composants/Champ.jsx'
import { TEXTES, remplir } from '../../textes.js'

const T = TEXTES.materiel
const G = T.guide

function Resultat({ conseil, variante, choix, onChoix }) {
  if (!conseil) return <p>{G.hors_plage}</p>
  const taille = variante.tailles.find((candidate) => candidate.taille === conseil.taille)
  const [petite, grande] = conseil.entre ?? []
  return (
    <>
      <p>
        <strong>{remplir(G.conseil, conseil)}</strong>
      </p>
      {conseil.entre && <p>{remplir(G.entre, { petite, grande })}</p>}
      {taille && (
        <>
          <p className={taille.disponible ? 'materiel-stock' : 'materiel-stock est-absent'}>
            {taille.disponible ? T.en_stock : T.en_rupture}
          </p>
          {taille.magasins > 0 && <p>{remplir(G.magasins, { nombre: taille.magasins })}</p>}
          {taille.taille === choix.taille ? (
            <p>{G.deja_choisie}</p>
          ) : (
            <button type="button" className="bouton" onClick={() => onChoix({ taille: taille.taille })}>
              {remplir(G.choisir, conseil)}
            </button>
          )}
        </>
      )}
    </>
  )
}

/** Guide des tailles : la mesure du surfeur donne la taille, qu'un bouton reporte dans « Mon choix ». */
export default function GuideTailles({ produit, choix, onChoix }) {
  // Les plages se lisent une fois par produit, pas à chaque chiffre tapé.
  const guide = useMemo(() => guideTailles(produit), [produit])
  const [mesure, setMesure] = useState('')

  return (
    <div className="formulaire">
      <Champ
        libelle={guide.unite === 'cm' ? G.question_cm : G.question_pointure}
        aide={remplir(G.aide, guide)}
        type="number"
        inputMode="numeric"
        min={guide.min}
        max={guide.max}
        value={mesure}
        onChange={(evenement) => setMesure(evenement.target.value)}
      />
      {guide.conseil && <p className="materiel-texte">{`« ${guide.conseil} »`}</p>}
      <div role="status">
        {mesure !== '' && (
          <Resultat
            conseil={recommanderTaille(guide, Number(mesure))}
            variante={produit.variantes[choix.variante]}
            choix={choix}
            onChoix={onChoix}
          />
        )}
      </div>
    </div>
  )
}
