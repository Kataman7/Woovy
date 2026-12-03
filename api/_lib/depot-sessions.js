// Lecture et écriture de la table « sessions » (docs/base-de-donnees.md).

const TABLE = 'sessions'

/** Enregistre une session validée et renvoie la ligne créée. */
export async function enregistrerSession(client, session) {
  const { data, error } = await client.from(TABLE).insert(session).select().single()
  if (error) throw new Error(`Enregistrement de la session impossible : ${error.message}`)
  return data
}

/** Sessions d'un surfeur, de la plus récente à la plus ancienne. */
export async function listerSessions(client, { pseudo, limite }) {
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .eq('pseudo', pseudo)
    .order('date_session', { ascending: false })
    .order('heure_debut', { ascending: false })
    .limit(limite)
  if (error) throw new Error(`Lecture des sessions impossible : ${error.message}`)
  return data
}
