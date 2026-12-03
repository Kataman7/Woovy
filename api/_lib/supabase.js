import { createClient } from '@supabase/supabase-js'

let client = null

/** Client Supabase du serveur, créé au premier appel avec la clé secrète. */
export function obtenirClient(env = process.env) {
  if (client) return client

  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: cle } = env
  if (!url || !cle) {
    throw new Error('Variables SUPABASE_URL et SUPABASE_SECRET_KEY manquantes.')
  }

  client = createClient(url, cle, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

/** Oublie le client : sert aux tests. */
export function reinitialiserClient() {
  client = null
}
