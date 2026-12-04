import qrAide from '../../package_design/Brandak/qr_aide_woovy.png'
import { TEXTES } from '../textes.js'

const T = TEXTES.aide

/** Page d'aide : QR code Brandak pour retrouver Woovy sur le téléphone. */
export default function Aide() {
  return (
    <section aria-labelledby="titre-ecran" className="aide">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p>{T.texte}</p>
      <img className="aide-qr" src={qrAide} alt={T.qr} width="240" height="240" loading="lazy" decoding="async" />
      <p className="intro">{T.astuce}</p>
    </section>
  )
}
