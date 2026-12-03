import { ValidationError, type GlobalBeforeChangeHook, type GlobalConfig } from 'payload'
import { AdresseIntrouvable, geocoder } from '../lib/geocodage'
import { revalidateSite } from '../lib/revalidate'
import { validerTelephone } from '../lib/telephone'

/**
 * Place le cabinet sur la carte : quand l'adresse change (ou n'a encore jamais
 * été localisée), elle est géocodée avant l'enregistrement. Une adresse
 * introuvable bloque l'enregistrement plutôt que d'afficher une carte fausse.
 */
const localiser: GlobalBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const adresse = (d: Record<string, unknown> | undefined) =>
    [d?.rue, d?.codePostal, d?.ville].map((v) => String(v ?? '').trim()).join('|')
  const dejaLocalisee = typeof originalDoc?.latitude === 'number' && typeof originalDoc?.longitude === 'number'
  if (dejaLocalisee && adresse(data) === adresse(originalDoc)) return data

  const erreur = (message: string) =>
    new ValidationError({ global: 'coordonnees', errors: [{ path: 'rue', label: 'Numéro et rue', message }], req }, req.t)
  try {
    const position = await geocoder(String(data.rue).trim(), String(data.codePostal).trim(), String(data.ville).trim())
    return { ...data, latitude: position.latitude, longitude: position.longitude, adresseCarte: position.libelle }
  } catch (err) {
    if (err instanceof AdresseIntrouvable) {
      throw erreur('Adresse introuvable sur la carte : vérifiez le numéro, la rue, le code postal et la ville.')
    }
    req.payload.logger.error({ err }, '[coordonnees] Géocodage impossible')
    throw erreur('Le service de localisation ne répond pas : réessayez dans quelques minutes.')
  }
}

/** Coordonnées du cabinet, reprises partout sur le site. */
export const Coordonnees: GlobalConfig = {
  slug: 'coordonnees',
  label: 'Coordonnées',
  admin: {
    group: 'Site',
    description:
      'Reprises partout sur le site : en-tête, page d’accueil, section Contact et sa carte, pied de page, articles et pages légales. La carte suit l’adresse à chaque enregistrement.',
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Adresse du cabinet',
      fields: [
        {
          name: 'rue',
          type: 'text',
          label: 'Numéro et rue',
          required: true,
          admin: { placeholder: '37 rue Colonel Grandier-Vazeille' },
        },
        {
          name: 'complement',
          type: 'text',
          label: 'Complément (facultatif)',
          admin: { placeholder: 'Bâtiment, étage, résidence…', description: 'Affiché sous la rue ; ignoré pour la carte.' },
        },
        {
          type: 'row',
          fields: [
            { name: 'codePostal', type: 'text', label: 'Code postal', required: true, admin: { width: '30%' } },
            { name: 'ville', type: 'text', label: 'Ville', required: true, admin: { width: '70%' } },
          ],
        },
        {
          name: 'apercuCarte',
          type: 'ui',
          admin: { components: { Field: '/src/components/admin/ApercuCarte#ApercuCarte' } },
        },
        // Position calculée à l'enregistrement (voir `localiser`), jamais saisie à la main.
        { name: 'latitude', type: 'number', admin: { hidden: true } },
        { name: 'longitude', type: 'number', admin: { hidden: true } },
        { name: 'adresseCarte', type: 'text', admin: { hidden: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Seconde adresse (sans carte)',
      admin: {
        description:
          'Par exemple le cabinet ou la boîte postale au Burkina Faso. Affichée dans la section Contact, le pied de page et les pages légales, sans carte. Laisser l’adresse vide pour ne rien afficher.',
      },
      fields: [
        {
          name: 'adresse2Libelle',
          type: 'text',
          label: 'Intitulé',
          admin: { placeholder: 'Burkina Faso', description: 'Affiché au-dessus de l’adresse (section Contact) ou à côté (pied de page).' },
        },
        {
          name: 'adresse2',
          type: 'textarea',
          label: 'Adresse',
          admin: {
            placeholder: 'BP 251\nOUAGA ZAD\n10020 OUAGADOUGOU',
            rows: 3,
            description: 'Une ligne d’adresse par ligne (Entrée pour passer à la ligne). La carte du site reste celle de l’adresse ci-dessus.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Téléphone et e-mail',
      fields: [
        {
          name: 'telephone',
          type: 'text',
          label: 'Téléphone principal',
          required: true,
          validate: (value: unknown) => validerTelephone(value, true),
          admin: {
            placeholder: '06 14 57 37 26',
            description: 'Affiché tel que saisi, dans l’en-tête et sur tous les boutons « Appeler ».',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'telephone2',
              type: 'text',
              label: 'Second téléphone (facultatif)',
              validate: (value: unknown) => validerTelephone(value, false),
              admin: { width: '50%', placeholder: '+226 45 37 93 30' },
            },
            {
              name: 'telephone2Libelle',
              type: 'text',
              label: 'Précision (facultatif)',
              admin: { width: '50%', placeholder: 'Burkina Faso', description: 'Affichée après le numéro, entre parenthèses.' },
            },
          ],
        },
        { name: 'email', type: 'email', label: 'E-mail', required: true },
      ],
    },
  ],
  hooks: {
    beforeChange: [localiser],
    afterChange: [() => revalidateSite()],
  },
}
