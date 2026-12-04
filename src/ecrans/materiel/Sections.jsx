import { TEXTES } from '../../textes.js'
import Accessoires from './Accessoires.jsx'
import Avis from './Avis.jsx'
import Choix from './Choix.jsx'
import GuideTailles from './GuideTailles.jsx'
import { ATOUTS_EPURES } from './lecture.js'
import SecondeVie from './SecondeVie.jsx'

const T = TEXTES.materiel

function Atouts({ produit, epuree }) {
  return (
    <ul className="materiel-liste">
      {produit.atouts.slice(0, epuree ? ATOUTS_EPURES : undefined).map(({ titre, texte }) => (
        <li key={titre}>
          <strong>{titre}</strong>
          {` : ${texte}`}
        </li>
      ))}
    </ul>
  )
}

function Caracteristiques({ produit }) {
  return (
    <dl className="materiel-fiche">
      {produit.caracteristiques.map(({ libelle, valeurs }) => (
        <div key={libelle}>
          <dt>{libelle}</dt>
          <dd>{valeurs.join(', ')}</dd>
        </div>
      ))}
    </dl>
  )
}

function Composants({ produit }) {
  return produit.details.map(({ titre, texte }) => (
    <details key={titre} className="repli">
      <summary>{titre}</summary>
      <p className="materiel-texte">{texte}</p>
    </details>
  ))
}

function Magasins({ produit, choix }) {
  return (
    <>
      <p className="intro">{T.magasins_aide}</p>
      <table className="tableau">
        <caption className="visuellement-cache">{T.sections.magasins}</caption>
        <thead>
          <tr>
            <th scope="col">{T.colonne_taille}</th>
            <th scope="col">{T.colonne_ligne}</th>
            <th scope="col">{T.colonne_magasins}</th>
          </tr>
        </thead>
        <tbody>
          {produit.variantes[choix.variante].tailles.map((taille) => (
            <tr key={taille.taille} aria-current={taille.taille === choix.taille ? 'true' : undefined}>
              <th scope="row">{taille.taille}</th>
              <td>{taille.disponible ? T.oui : T.non}</td>
              <td>{taille.magasins}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function Entretien({ produit }) {
  const { conseils, symboles, stockage, restriction, notice } = produit.entretien
  return (
    <>
      <p className="materiel-texte">{conseils}</p>
      <ul className="materiel-liste">
        {symboles.map((symbole) => (
          <li key={symbole}>{symbole}</li>
        ))}
      </ul>
      {stockage && <p className="materiel-texte">{`${T.stockage} : ${stockage}`}</p>}
      {restriction && <p className="materiel-texte">{`${T.restriction} : ${restriction}`}</p>}
      {notice && (
        <p>
          <a href={notice} rel="noreferrer">
            {T.notice}
          </a>
        </p>
      )}
    </>
  )
}

function Impact({ produit }) {
  const { total, ...etapes } = produit.impact_co2_kg
  return (
    <>
      <p>
        {`${T.impact_total} : `}
        <strong>{`${total.toLocaleString('fr-FR')} ${T.impact_unite}`}</strong>
      </p>
      <dl className="materiel-fiche">
        {Object.entries(etapes).map(([etape, valeur]) => (
          <div key={etape}>
            <dt>{T.impact_etapes[etape]}</dt>
            <dd>{`${valeur.toLocaleString('fr-FR')} ${T.impact_unite}`}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function Tests({ produit }) {
  const { annees, detail } = produit.garantie
  return (
    <>
      <p className="materiel-texte">{produit.tests}</p>
      {annees && <p>{`${T.garantie} : ${annees} ${T.ans}${detail ? `. ${detail}` : ''}`}</p>}
    </>
  )
}

/** Contenu de chaque section, par identifiant (voir sectionsDe dans partage/produits.js). */
export const SECTIONS = {
  choix: Choix,
  guide: GuideTailles,
  accessoires: Accessoires,
  seconde_vie: SecondeVie,
  atouts: Atouts,
  avis: Avis,
  caracteristiques: Caracteristiques,
  composants: Composants,
  magasins: Magasins,
  entretien: Entretien,
  impact: Impact,
  tests: Tests,
}
