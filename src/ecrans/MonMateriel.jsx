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
import BarreLecture from './materiel/BarreLecture.jsx'
import ConseilNiveau from './materiel/ConseilNiveau.jsx'
import { ecrireNiveau, lireNiveau } from './materiel/conseil.js'
import { ecrirePreferences, lirePreferences, sectionsAffichees } from './materiel/lecture.js'
import { SECTIONS } from './materiel/Sections.jsx'
import { useConseil } from './materiel/useConseil.js'

const T = TEXTES.materiel

function choixInitial(produit) {
  const variante = varianteParDefaut(produit)
  return { variante, taille: tailleParDefaut(produit.variantes[variante]) }
}

function Fiche({ produit, preferences, onPreferences, niveau, onNiveau }) {
  const [choix, setChoix] = useState(() => choixInitial(produit))
  const conseil = useConseil(produit.id, niveau)
  const texteConseil = conseil.phase === 'pret' ? conseil.donnees?.texte : null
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
    <>
      <BarreLecture
        produit={produit}
        choix={choix}
        conseil={texteConseil}
        preferences={preferences}
        onPreferences={onPreferences}
      />
      <article className={`materiel-fiche-produit gabarit-${gabarit}`} style={{ fontSize: `${preferences.taille}%` }}>
        <header>
          <p className="materiel-gabarit">{T.gabarits[gabarit]}</p>
          <h2>{produit.nom}</h2>
          <p className="intro">
            {`${produit.marque} · ${produit.note.moyenne.toLocaleString('fr-FR')} ${T.note_sur} (${produit.note.nombre.toLocaleString('fr-FR')} ${T.avis})`}
          </p>
          {!preferences.epuree && (
            <>
              <img src={produit.variantes[choix.variante].image} alt={produit.variantes[choix.variante].libelle} width="480" height="480" loading="lazy" />
              <p>{produit.accroche}</p>
              <p className="materiel-surf">
                <strong>{`${T.cote_surf} : `}</strong>
                {produit.usage_surf}
              </p>
            </>
          )}
        </header>

        <ConseilNiveau niveau={niveau} onNiveau={onNiveau} conseil={conseil} />

        {sectionsAffichees(sections, preferences.epuree).map((section) => {
          const Contenu = SECTIONS[section]
          return (
            <section key={section} aria-labelledby={`titre-${section}`}>
              <h3 id={`titre-${section}`}>{T.sections[section]}</h3>
              <Contenu produit={produit} choix={choix} onChoix={choisir} epuree={preferences.epuree} niveau={niveau} />
            </section>
          )
        })}

        <p>
          <a href={produit.source} rel="noreferrer">
            {T.source}
          </a>
        </p>
      </article>
    </>
  )
}

export default function MonMateriel() {
  const [idProduit, setIdProduit] = useState(CATALOGUE[0].id)
  const produit = trouverProduit(idProduit)
  // Les réglages de lecture valent pour tous les produits et sont retenus sur l'appareil.
  const [preferences, setPreferences] = useState(() => lirePreferences(globalThis.localStorage))
  const changerPreferences = (nouvelles) => {
    setPreferences(nouvelles)
    ecrirePreferences(globalThis.localStorage, nouvelles)
  }
  // Le niveau (Débutant / Expert) vaut aussi pour tous les produits.
  const [niveau, setNiveau] = useState(() => lireNiveau(globalThis.localStorage))
  const changerNiveau = (nouveau) => {
    setNiveau(nouveau)
    ecrireNiveau(globalThis.localStorage, nouveau)
  }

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

      <Fiche
        key={produit.id}
        produit={produit}
        preferences={preferences}
        onPreferences={changerPreferences}
        niveau={niveau}
        onNiveau={changerNiveau}
      />
    </section>
  )
}
