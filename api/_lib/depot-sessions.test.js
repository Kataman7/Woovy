// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { enregistrerSession, listerSessions, versSession } from './depot-sessions.js'

function fauxClient(resultat) {
  const single = vi.fn().mockResolvedValue(resultat)
  const select = vi.fn(() => ({ single }))
  const insert = vi.fn(() => ({ select }))
  const from = vi.fn(() => ({ insert }))
  return { client: { from }, from, insert }
}

describe('versSession', () => {
  it('ramène les heures de Postgres au format HH:MM', () => {
    expect(versSession({ id: 'a', heure_debut: '23:30:00', heure_fin: '00:15:00' })).toEqual({
      id: 'a',
      heure_debut: '23:30',
      heure_fin: '00:15',
    })
  })

  it('laisse une heure déjà au format HH:MM', () => {
    expect(versSession({ heure_debut: '08:15', heure_fin: '09:45' })).toEqual({
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
  })
})

describe('enregistrerSession', () => {
  it('insère dans la table sessions et renvoie la ligne créée, heures en HH:MM', async () => {
    const ligne = { id: 'abc', pseudo: 'lea', heure_debut: '08:15:00', heure_fin: '09:45:00' }
    const { client, from, insert } = fauxClient({ data: ligne, error: null })

    await expect(enregistrerSession(client, { pseudo: 'lea' })).resolves.toEqual({
      id: 'abc',
      pseudo: 'lea',
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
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
    const lignes = [
      { id: '2', heure_debut: '17:00:00', heure_fin: '18:30:00' },
      { id: '1', heure_debut: '08:15:00', heure_fin: '09:45:00' },
    ]
    const { client, requete } = fauxClientDeLecture({ data: lignes, error: null })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 10 })).resolves.toEqual([
      { id: '2', heure_debut: '17:00', heure_fin: '18:30' },
      { id: '1', heure_debut: '08:15', heure_fin: '09:45' },
    ])
    expect(client.from).toHaveBeenCalledWith('sessions')
    expect(requete.eq).toHaveBeenCalledWith('pseudo', 'lea')
    expect(requete.order.mock.calls).toEqual([
      ['date_session', { ascending: false }],
      ['heure_debut', { ascending: false }],
      ['cree_le', { ascending: false }],
    ])
    expect(requete.limit).toHaveBeenCalledWith(10)
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClientDeLecture({ data: null, error: { message: 'délai dépassé' } })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 10 })).rejects.toThrow('délai dépassé')
  })
})
