// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { enregistrerConseil, lireConseil } from './depot-conseils.js'

function fauxClientDeLecture(resultat) {
  const requete = {
    select: vi.fn(() => requete),
    eq: vi.fn(() => requete),
    maybeSingle: vi.fn().mockResolvedValue(resultat),
  }
  return { client: { from: vi.fn(() => requete) }, requete }
}

describe('lireConseil', () => {
  it('lit le texte gardé pour le produit et le niveau', async () => {
    const { client, requete } = fauxClientDeLecture({ data: { texte: 'Bonjour' }, error: null })

    await expect(lireConseil(client, 'velo', 'expert')).resolves.toBe('Bonjour')
    expect(client.from).toHaveBeenCalledWith('conseils_ia')
    expect(requete.eq).toHaveBeenCalledWith('produit_id', 'velo')
    expect(requete.eq).toHaveBeenCalledWith('niveau', 'expert')
  })

  it('renvoie null quand rien n’est gardé', async () => {
    const { client } = fauxClientDeLecture({ data: null, error: null })
    await expect(lireConseil(client, 'velo', 'expert')).resolves.toBeNull()
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClientDeLecture({ data: null, error: { message: 'permission denied' } })
    await expect(lireConseil(client, 'velo', 'expert')).rejects.toThrow('permission denied')
  })
})

describe('enregistrerConseil', () => {
  const CONSEIL = { produit_id: 'velo', niveau: 'expert', texte: 'Bonjour', modele: 'claude-haiku-5-5' }

  it('insère sans écraser un conseil déjà gardé', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null })
    const client = { from: vi.fn(() => ({ upsert })) }

    await enregistrerConseil(client, CONSEIL)
    expect(client.from).toHaveBeenCalledWith('conseils_ia')
    expect(upsert).toHaveBeenCalledWith(CONSEIL, { onConflict: 'produit_id,niveau', ignoreDuplicates: true })
  })

  it('lève une erreur quand la base refuse', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: { message: 'base indisponible' } })
    await expect(enregistrerConseil({ from: () => ({ upsert }) }, CONSEIL)).rejects.toThrow('base indisponible')
  })
})
