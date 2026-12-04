import { useMemo, useState } from 'react'
import {
  CATALOGUE,
  gabaritDe,
  sectionsDe,
  tailleParDefaut,
  trouverProduit,
  varianteParDefaut,
} from '../../partage/produits.js'
import { TEXTES } from '../textes.js'
import { SECTIONS } from './materiel/Sections.jsx'

const T = TEXTES.materiel

function choixInitial(produit) {
  const variante = varianteParDefaut(produit)
  return { variante, taille: tailleParDefaut(produit.variantes[variante]) }
}

function Fiche({ produit }) {
  const [choix, setChoix] = useState(() => choixInitial(produit))
  // Gabarit et sections ne dépendent que du produit : inutile de les recalculer à chaque choix.
  const gabarit = useMemo(() => gabaritDe(produit), [produit])
  const sections = useMemo(() => sectionsDe(produit), [produit])

  // Changer de couleur remet une taille valable pour cette couleur.
  const choisir = (modif) =>
    setChoix((avant) =>
      modif.variante === undefined
        ? { ...avant, ...modif }
        : { variante: modif.variante, taille: tailleParDefaut(produit.variantes[modif.variante]) },
    )

  return (
    <article className={`materiel-fiche-produit gabarit-${gabarit}`}>
      <header>
        <p className="materiel-gabarit">{T.gabarits[gabarit]}</p>
        <h2>{produit.nom}</h2>
        <p className="intro">
          {`${produit.marque} · ${produit.note.moyenne.toLocaleString('fr-FR')} ${T.note_sur} (${produit.note.nombre.toLocaleString('fr-FR')} ${T.avis})`}
        </p>
        <img src={produit.variantes[choix.variante].image} alt={produit.variantes[choix.variante].libelle} width="480" height="480" loading="lazy" />
        <p>{produit.accroche}</p>
        <p className="materiel-surf">
          <strong>{`${T.cote_surf} : `}</strong>
          {produit.usage_surf}
        </p>
      </header>

      {sections.map((section) => {
        const Contenu = SECTIONS[section]
        return (
          <section key={section} aria-labelledby={`titre-${section}`}>
            <h3 id={`titre-${section}`}>{T.sections[section]}</h3>
            <Contenu produit={produit} choix={choix} onChoix={choisir} />
          </section>
        )
      })}

      <p>
        <a href={produit.source} rel="noreferrer">
          {T.source}
        </a>
      </p>
    </article>
  )
}

export default function MonMateriel() {
  const [idProduit, setIdProduit] = useState(CATALOGUE[0].id)
  const produit = trouverProduit(idProduit)

  return (
    <section aria-labelledby="titre-ecran" className="materiel">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <fieldset className="cases">
        <legend>{T.choix_produit}</legend>
        {CATALOGUE.map(({ id, nature, marque }) => (
          <label key={id}>
            <input type="radio" name="produit" checked={id === idProduit} onChange={() => setIdProduit(id)} />
            {`${nature} ${marque}`}
          </label>
        ))}
      </fieldset>

      <Fiche key={produit.id} produit={produit} />
    </section>
  )
}
