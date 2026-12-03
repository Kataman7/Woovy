// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createClient } from '@supabase/supabase-js'
import { obtenirClient, reinitialiserClient } from './supabase.js'

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ faux: 'client' })),
}))

const env = { SUPABASE_URL: 'https://exemple.supabase.co', SUPABASE_SECRET_KEY: 'cle-de-test' }

beforeEach(() => {
  reinitialiserClient()
  createClient.mockClear()
})

describe('obtenirClient', () => {
  it('crée le client avec l’URL et la clé secrète, sans session', () => {
    expect(obtenirClient(env)).toEqual({ faux: 'client' })
    expect(createClient).toHaveBeenCalledWith('https://exemple.supabase.co', 'cle-de-test', {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  })

  it('réutilise le même client aux appels suivants', () => {
    expect(obtenirClient(env)).toBe(obtenirClient(env))
    expect(createClient).toHaveBeenCalledTimes(1)
  })

  it.each([
    [{ SUPABASE_URL: env.SUPABASE_URL }],
    [{ SUPABASE_SECRET_KEY: env.SUPABASE_SECRET_KEY }],
    [{}],
  ])('refuse de démarrer sans les deux variables (%o)', (incomplet) => {
    expect(() => obtenirClient(incomplet)).toThrow('SUPABASE_URL')
    expect(createClient).not.toHaveBeenCalled()
  })

  it('lit process.env par défaut', () => {
    vi.stubEnv('SUPABASE_URL', env.SUPABASE_URL)
    vi.stubEnv('SUPABASE_SECRET_KEY', env.SUPABASE_SECRET_KEY)

    expect(obtenirClient()).toEqual({ faux: 'client' })

    vi.unstubAllEnvs()
  })
})
