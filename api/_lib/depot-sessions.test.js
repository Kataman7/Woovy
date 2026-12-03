// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { enregistrerSession, listerSessions } from './depot-sessions.js'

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

describe('listerSessions', () => {
  function fauxClientDeLecture(resultat) {
    const requete = {
      select: vi.fn(() => requete),
      eq: vi.fn(() => requete),
      order: vi.fn(() => requete),
      limit: vi.fn().mockResolvedValue(resultat),
    }
    return { client: { from: vi.fn(() => requete) }, requete }
  }

  it('lit les sessions du pseudo, les plus récentes d’abord, dans la limite demandée', async () => {
    const lignes = [{ id: '2' }, { id: '1' }]
    const { client, requete } = fauxClientDeLecture({ data: lignes, error: null })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 10 })).resolves.toBe(lignes)
    expect(client.from).toHaveBeenCalledWith('sessions')
    expect(requete.eq).toHaveBeenCalledWith('pseudo', 'lea')
    expect(requete.order.mock.calls).toEqual([
      ['date_session', { ascending: false }],
      ['heure_debut', { ascending: false }],
    ])
    expect(requete.limit).toHaveBeenCalledWith(10)
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClientDeLecture({ data: null, error: { message: 'délai dépassé' } })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 10 })).rejects.toThrow('délai dépassé')
  })
})
