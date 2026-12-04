import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useChargement } from './useChargement.js'

/** Chargement dont on décide à la main la réussite ou l'échec. */
function chargementManuel() {
  const enAttente = []
  const charger = (parametre) =>
    new Promise((resoudre, rejeter) => enAttente.push({ parametre, resoudre, rejeter }))
  return { charger, enAttente }
}

describe('useChargement', () => {
  it('ignore une erreur arrivée après un changement de paramètre', async () => {
    const { charger, enAttente } = chargementManuel()
    const { result, rerender } = renderHook(({ parametre }) => useChargement(charger, parametre), {
      initialProps: { parametre: 'a' },
    })

    rerender({ parametre: 'b' })
    await act(async () => enAttente[1].resoudre('données de b'))
    await act(async () => enAttente[0].rejeter(new Error('trop tard')))

    expect(result.current.phase).toBe('pret')
    expect(result.current.donnees).toBe('données de b')
  })
})
