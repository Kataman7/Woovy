// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { CATALOGUE } from '../../partage/produits.js'
import { MAX_ENTREE, MAX_TOKENS, MODELE, construireEntree, demanderConseilIa } from './conseil-ia.js'

const [CHAUSSETTES, VELO] = CATALOGUE

const reponseClaude = (message, statut = 200) => Response.json(message, { status: statut })
const MESSAGE = { stop_reason: 'end_turn', content: [{ type: 'text', text: ' Rince ton vélo. ' }] }

describe('construireEntree', () => {
  it('décrit le produit et le public, sans dépasser 1000 caractères', () => {
    for (const produit of CATALOGUE) {
      for (const niveau of ['debutant', 'expert']) {
        const entree = construireEntree(produit, niveau)
        expect(entree.length).toBeLessThanOrEqual(MAX_ENTREE)
        expect(entree).toContain(`Usage en surf : ${produit.usage_surf}`)
      }
    }
    expect(construireEntree(VELO, 'debutant')).toMatch(/^Conseil pour un surfeur débutant/)
    expect(construireEntree(VELO, 'expert')).toMatch(/^Conseil pour un surfeur expérimenté/)
    expect(construireEntree(VELO, 'expert')).toContain('Niveau de pratique : confirmé')
  })

  it('saute les données absentes', () => {
    const entree = construireEntree(CHAUSSETTES, 'debutant')
    expect(entree).not.toContain('Stockage')
    expect(entree).not.toContain('Restriction')
  })

  it('tronque une fiche trop longue', () => {
    const longue = { ...CHAUSSETTES, accroche: 'x'.repeat(2000) }
    expect(construireEntree(longue, 'expert')).toHaveLength(MAX_ENTREE)
  })
})

describe('demanderConseilIa', () => {
  it('appelle l’API Claude avec le modèle, la limite de jetons et la clé', async () => {
    const envoyer = vi.fn().mockResolvedValue(reponseClaude(MESSAGE))

    await expect(demanderConseilIa({ cle: 'cle-test', entree: 'Fiche', envoyer })).resolves.toBe('Rince ton vélo.')

    const [url, options] = envoyer.mock.calls[0]
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(options.method).toBe('POST')
    expect(options.headers).toMatchObject({ 'x-api-key': 'cle-test', 'anthropic-version': '2023-06-01' })
    const corps = JSON.parse(options.body)
    expect(corps).toMatchObject({ model: MODELE, max_tokens: MAX_TOKENS, thinking: { type: 'disabled' } })
    expect(MODELE).toBe('claude-haiku-5-5')
    expect(MAX_TOKENS).toBe(400)
    expect(corps.messages).toEqual([{ role: 'user', content: 'Fiche' }])
  })

  it('lève une erreur quand l’API répond en erreur', async () => {
    const envoyer = vi.fn().mockResolvedValue(reponseClaude({ type: 'error' }, 529))
    await expect(demanderConseilIa({ cle: 'c', entree: 'e', envoyer })).rejects.toThrow('statut 529')
  })

  it.each(['refusal', 'max_tokens'])('lève une erreur quand la réponse s’arrête sur %s', async (arret) => {
    const envoyer = vi.fn().mockResolvedValue(reponseClaude({ ...MESSAGE, stop_reason: arret }))
    await expect(demanderConseilIa({ cle: 'c', entree: 'e', envoyer })).rejects.toThrow(arret)
  })

  it('lève une erreur quand la réponse ne contient aucun texte', async () => {
    const envoyer = vi.fn().mockResolvedValue(reponseClaude({ stop_reason: 'end_turn', content: [{ type: 'thinking' }] }))
    await expect(demanderConseilIa({ cle: 'c', entree: 'e', envoyer })).rejects.toThrow('réponse vide')
  })
})
