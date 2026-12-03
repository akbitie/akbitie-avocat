import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { urlCarte } from './geocodage'
import { lienTel } from './telephone'

/** Contenus saisis dans l'administration (/BO), tels que les pages du site les affichent. */

const payload = () => getPayload({ config })

export type CoordonneesView = {
  rue: string
  complement: string | null
  codePostal: string
  ville: string
  /** « 37 rue …, 33000 Bordeaux » */
  adresseLigne: string
  telephone: string
  telHref: string
  telephone2: string | null
  tel2Href: string | null
  telephone2Libelle: string | null
  email: string
  /** Seconde adresse (sans carte), ligne par ligne ; vide si non renseignée. */
  adresse2Lignes: string[]
  adresse2Libelle: string | null
  /** Carte OpenStreetMap à intégrer, si l'adresse a été localisée. */
  carte: string | null
}

const texte = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Coordonnées du cabinet (rubrique « Coordonnées » de l'administration). */
export const getCoordonnees = cache(async (): Promise<CoordonneesView> => {
  const doc = await (await payload()).findGlobal({ slug: 'coordonnees', depth: 0 })
  const rue = texte(doc.rue)
  const codePostal = texte(doc.codePostal)
  const ville = texte(doc.ville)
  const telephone = texte(doc.telephone)
  const telephone2 = texte(doc.telephone2) || null
  return {
    rue,
    complement: texte(doc.complement) || null,
    codePostal,
    ville,
    adresseLigne: `${rue}, ${codePostal} ${ville}`,
    telephone,
    telHref: lienTel(telephone),
    telephone2,
    tel2Href: telephone2 ? lienTel(telephone2) : null,
    telephone2Libelle: texte(doc.telephone2Libelle) || null,
    email: texte(doc.email),
    adresse2Lignes: texte(doc.adresse2).split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
    adresse2Libelle: texte(doc.adresse2Libelle) || null,
    carte: typeof doc.latitude === 'number' && typeof doc.longitude === 'number' ? urlCarte(doc.latitude, doc.longitude) : null,
  }
})

export type ArticleView = {
  slug: string
  title: string
  excerpt: string
  /** Date ISO. */
  date: string
  domain: string
  tags: string[]
  content: SerializedEditorState | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toArticle = (doc: any): ArticleView => ({
  slug: doc.slug,
  title: doc.title,
  excerpt: doc.excerpt ?? '',
  date: doc.date,
  domain: doc.domain,
  tags: Array.isArray(doc.tags) ? doc.tags.filter(Boolean) : [],
  content: doc.content ?? null,
})

/** Articles publiés, du plus récent au plus ancien. */
export const getArticles = cache(async (limit?: number): Promise<ArticleView[]> => {
  const { docs } = await (await payload()).find({
    collection: 'articles',
    where: { _status: { equals: 'published' } },
    sort: '-date',
    depth: 0,
    ...(limit ? { limit } : { pagination: false }),
  })
  return docs.map(toArticle)
})

/** Un article publié, par l'adresse de sa page. */
export const getArticle = cache(async (slug: string): Promise<ArticleView | null> => {
  const { docs } = await (await payload()).find({
    collection: 'articles',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 0,
  })
  return docs[0] ? toArticle(docs[0]) : null
})
