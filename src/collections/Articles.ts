import type { CollectionConfig, FieldHook } from 'payload'
import { DOMAINES } from '../lib/domaines'
import { publishedAccess, revalidateHooks } from './access'

/** « Garantie décennale : ce que… » → « garantie-decennale-ce-que » */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .toLowerCase()
    .replace(/['’]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/g, '')
}

/** Adresse de la page : tirée du titre tant qu'elle n'a pas été saisie à la main. */
const fillSlug: FieldHook = ({ value, data }) => {
  const source = typeof value === 'string' && value.trim() ? value : data?.title
  return typeof source === 'string' ? slugify(source) : value
}

/** Articles de la rubrique « Ressources juridiques » (accueil et page /ressources). */
export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Article', plural: 'Ressources juridiques' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'domain', 'date', '_status'],
    listSearchableFields: ['title', 'excerpt'],
    group: 'Site',
    description:
      'Articles de la rubrique « Ressources juridiques », du plus récent au plus ancien. Les six plus récents sont repris sur la page d’accueil.',
    preview: (doc) => (doc?.slug ? `/ressources/${doc.slug}` : null),
  },
  defaultSort: '-date',
  versions: { drafts: true },
  access: publishedAccess,
  fields: [
    { name: 'title', type: 'text', label: 'Titre', required: true },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Chapô',
      required: true,
      admin: {
        description: 'Deux ou trois phrases de présentation : affichées sur la carte de l’article et en tête de la page.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Texte de l’article',
      required: true,
    },
    {
      name: 'tags',
      type: 'text',
      label: 'Mots-clés',
      hasMany: true,
      admin: {
        description: 'Tapez un mot-clé puis Entrée. Les trois premiers sont affichés sur la carte, tous en tête de l’article.',
      },
    },
    {
      name: 'date',
      type: 'date',
      label: 'Date de publication',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
        description: 'Fixe l’ordre des articles (le plus récent en premier).',
      },
    },
    {
      name: 'domain',
      type: 'select',
      label: 'Domaine',
      required: true,
      options: Object.entries(DOMAINES).map(([value, label]) => ({ value, label })),
      admin: { position: 'sidebar', description: 'Étiquette affichée au-dessus du titre.' },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Adresse de la page',
      unique: true,
      index: true,
      hooks: { beforeValidate: [fillSlug] },
      admin: {
        position: 'sidebar',
        description:
          'Fin de l’adresse : /ressources/… Remplie à partir du titre si elle est laissée vide. La changer casse les liens déjà partagés.',
      },
    },
  ],
  hooks: revalidateHooks,
}
