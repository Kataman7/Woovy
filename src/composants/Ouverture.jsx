import { useEffect, useRef } from 'react'
import logo from '../../package_design/Brandak/logo_woovy_rond.png'
import { DUREE_OUVERTURE_MS } from '../ouverture.js'
import { TEXTES } from '../textes.js'

/**
 * Écran d'ouverture Brandak : logo sur violet et accroche, 1,2 s au plus.
 * Le bouton « Passer » reçoit le focus : Entrée, Espace ou Échap le ferment.
 */
export default function Ouverture({ onFin }) {
  const bouton = useRef(null)

  useEffect(() => {
    bouton.current?.focus()
    const minuteur = setTimeout(onFin, DUREE_OUVERTURE_MS)
    const surTouche = (evenement) => {
      if (evenement.key === 'Escape') onFin()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      clearTimeout(minuteur)
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFin])

  return (
    <div className="ouverture">
      <img src={logo} alt={TEXTES.appli.nom} width="160" height="160" decoding="async" />
      <p className="ouverture-accroche">{TEXTES.appli.accroche}</p>
      <button type="button" ref={bouton} className="ouverture-passer" onClick={onFin}>
        {TEXTES.ouverture.passer}
      </button>
    </div>
  )
}
