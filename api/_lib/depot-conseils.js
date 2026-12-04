// Lecture et écriture de la table « conseils_ia », cache des réponses de Claude
// par produit et par niveau (docs/base-de-donnees.md).

const TABLE = 'conseils_ia'

/** Texte gardé pour ce produit et ce niveau, ou null. */
export async function lireConseil(client, produitId, niveau) {
  const { data, error } = await client
    .from(TABLE)
    .select('texte')
    .eq('produit_id', produitId)
    .eq('niveau', niveau)
    .maybeSingle()
  if (error) throw new Error(`Lecture du conseil impossible : ${error.message}`)
  return data?.texte ?? null
}

/** Garde un conseil ; si un autre appel l'a gardé entre-temps, la première version reste. */
export async function enregistrerConseil(client, conseil) {
  const { error } = await client
    .from(TABLE)
    .upsert(conseil, { onConflict: 'produit_id,niveau', ignoreDuplicates: true })
  if (error) throw new Error(`Enregistrement du conseil impossible : ${error.message}`)
}
