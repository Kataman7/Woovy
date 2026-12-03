// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { enregistrerSession } from './depot-sessions.js'

function fauxClient(resultat) {
  const single = vi.fn().mockResolvedValue(resultat)
  const select = vi.fn(() => ({ single }))
  const insert = vi.fn(() => ({ select }))
  const from = vi.fn(() => ({ insert }))
  return { client: { from }, from, insert }
}

describe('enregistrerSession', () => {
  it('insère dans la table sessions et renvoie la ligne créée', async () => {
    const ligne = { id: 'abc', pseudo: 'lea' }
    const { client, from, insert } = fauxClient({ data: ligne, error: null })

    await expect(enregistrerSession(client, { pseudo: 'lea' })).resolves.toBe(ligne)
    expect(from).toHaveBeenCalledWith('sessions')
    expect(insert).toHaveBeenCalledWith({ pseudo: 'lea' })
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClient({ data: null, error: { message: 'violation de contrainte' } })

    await expect(enregistrerSession(client, {})).rejects.toThrow('violation de contrainte')
  })
})
