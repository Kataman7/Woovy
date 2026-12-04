// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { MAX_TOKENS, construireConsigne, demanderChampsIa, lireJson } from './saisie-ia.js'

const reponseClaude = (texte) => Response.json({ stop_reason: 'end_turn', content: [{ type: 'text', text: texte }] })

describe('construireConsigne', () => {
  it('liste les champs, les valeurs permises, les spots et la date du jour', () => {
    const consigne = construireConsigne('2026-12-04')
    expect(consigne).toContain('2026-12-04')
    expect(consigne).toContain('Hossegor : La Gravière')
    expect(consigne).toContain('planche_a_voile')
    expect(consigne).toContain('creme_solaire')
    expect(consigne).toContain('hydrocarbures')
    expect(consigne).toContain('irritation_yeux')
    expect(consigne).toContain('bateaux_voile')
    expect(consigne).toContain('duree_minutes')
  })
})

describe('lireJson', () => {
  it('extrait l’objet, même entouré de texte', () => {
    expect(lireJson('Voici : {"spot": "La Nord"} !')).toEqual({ spot: 'La Nord' })
  })

  it.each(['pas de JSON', '} à l’envers {', '[1, 2]', '{"spot": }'])('refuse « %s »', (texte) => {
    expect(() => lireJson(texte)).toThrow()
  })
})

describe('demanderChampsIa', () => {
  it('envoie le récit avec la consigne et 300 jetons au plus', async () => {
    const envoyer = vi.fn().mockResolvedValue(reponseClaude('{"spot":"La Nord"}'))

    await expect(
      demanderChampsIa({ cle: 'cle-test', recit: 'La Nord, 1h30', dateDuJour: '2026-12-04', envoyer }),
    ).resolves.toEqual({ spot: 'La Nord' })

    const corps = JSON.parse(envoyer.mock.calls[0][1].body)
    expect(MAX_TOKENS).toBe(300)
    expect(corps).toMatchObject({ model: 'claude-haiku-5-5', max_tokens: 300 })
    expect(corps.system).toContain('2026-12-04')
    expect(corps.messages).toEqual([{ role: 'user', content: 'La Nord, 1h30' }])
  })
})
