// Lecture et écriture de la table « sessions » (docs/base-de-donnees.md).

const TABLE = 'sessions'

/** Enregistre une session validée et renvoie la ligne créée. */
export async function enregistrerSession(client, session) {
  const { data, error } = await client.from(TABLE).insert(session).select().single()
  if (error) throw new Error(`Enregistrement de la session impossible : ${error.message}`)
  return data
}
