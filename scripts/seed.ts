/**
 * Charge dans l'administration les contenus de départ de la maquette : les
 * coordonnées du cabinet (géolocalisées au passage pour la carte) et les huit
 * articles de « Ressources juridiques ».
 *
 * Idempotent : des coordonnées déjà saisies et un article déjà présent (même
 * adresse de page) sont laissés tels quels. On peut donc relancer sans risque
 * d'écraser des modifications faites depuis l'administration. En local, crée
 * aussi les tables de la base SQLite.
 *
 *   npm run seed
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { slugify } from '../src/collections/Articles'
import { ARTICLES_INITIAUX } from './articles-initiaux'

const COORDONNEES = {
  rue: '37 rue Colonel Grandier-Vazeille',
  codePostal: '33000',
  ville: 'Bordeaux',
  telephone: '06 14 57 37 26',
  telephone2: '+226 45 37 93 30',
  telephone2Libelle: 'Burkina Faso',
  email: 'akbitie.avocat@gmail.com',
  adresse2Libelle: 'Burkina Faso',
  adresse2: 'BP 251\nOuaga ZAD\n10020 Ouagadougou',
}

/** Paragraphes de texte brut → contenu de l'éditeur de texte de Payload (Lexical). */
function versLexical(paragraphes: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphes.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 }],
      })),
    },
  }
}

async function main() {
  const payload = await getPayload({ config })

  const coordonnees = await payload.findGlobal({ slug: 'coordonnees', depth: 0 })
  if (!coordonnees.rue) {
    await payload.updateGlobal({ slug: 'coordonnees', data: COORDONNEES })
    payload.logger.info('Coordonnées enregistrées et localisées.')
  }

  let created = 0
  for (const article of ARTICLES_INITIAUX) {
    const existing = await payload.find({
      collection: 'articles',
      // L'adresse est normalisée à l'enregistrement (minuscules, sans accents).
      where: { slug: { equals: slugify(article.slug) } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (existing.docs[0]) continue
    await payload.create({
      collection: 'articles',
      data: { ...article, date: new Date(`${article.date}T12:00:00`).toISOString(), content: versLexical(article.content), _status: 'published' },
    })
    created++
  }

  payload.logger.info(`Amorçage terminé : ${created} article(s) créé(s).`)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
