import { useEffect, useRef, useState } from 'react'

/** Largeur en pixels d'un élément, suivie quand l'écran change de taille. */
export function useLargeur(parDefaut) {
  const ref = useRef(null)
  const [largeur, setLargeur] = useState(parDefaut)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return undefined
    const observateur = new ResizeObserver(([entree]) => {
      setLargeur(Math.round(entree.contentRect.width) || parDefaut)
    })
    observateur.observe(element)
    return () => observateur.disconnect()
  }, [parDefaut])

  return [ref, largeur]
}
