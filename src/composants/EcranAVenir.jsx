import { TEXTES } from '../textes.js'

/** Écran pas encore construit : son titre et un message d'attente. */
export default function EcranAVenir({ ecran }) {
  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{TEXTES.nav[ecran]}</h1>
      <p>{TEXTES.appli.bientot}</p>
    </section>
  )
}
