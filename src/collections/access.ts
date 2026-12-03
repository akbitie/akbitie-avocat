import type { CollectionConfig } from 'payload'
import { revalidateSite } from '../lib/revalidate'

/** Visible de tous une fois publié ; brouillons réservés aux comptes de l'administration. */
export const publishedAccess: CollectionConfig['access'] = {
  read: ({ req }) => {
    if (req.user) return true
    return { _status: { equals: 'published' } }
  },
  create: ({ req }) => Boolean(req.user),
  update: ({ req }) => Boolean(req.user),
  delete: ({ req }) => Boolean(req.user),
}

/** Un article modifié ou supprimé apparaît sur le site dès l'enregistrement. */
export const revalidateHooks: CollectionConfig['hooks'] = {
  afterChange: [() => revalidateSite()],
  afterDelete: [() => revalidateSite()],
}
