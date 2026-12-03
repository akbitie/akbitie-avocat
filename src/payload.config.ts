import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Articles } from './collections/Articles'
import { Coordonnees } from './globals/Coordonnees'
import { resendEmailAdapter } from './lib/payloadEmailAdapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseURI = process.env.DATABASE_URI || ''
// Production : Postgres. Local : SQLite (voir .env.example).
const usePostgres = databaseURI.startsWith('postgres')

/**
 * Outils de l'éditeur de texte des articles : ceux de Payload, sans l'insertion
 * de fichiers ni de liens internes (pas de bibliothèque de fichiers sur ce
 * site), sans les styles de code, et avec deux niveaux de titre seulement
 * (le titre de l'article est déjà le titre principal de la page).
 */
const RETIRES = ['upload', 'relationship', 'heading', 'checklist', 'inlineCode', 'subscript', 'superscript', 'indent']

export default buildConfig({
  // Administration : https://<domaine>/BO — doit correspondre au dossier
  // src/app/(payload)/BO.
  routes: { admin: '/BO' },
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— Administration Maître BITIE',
    },
    components: {
      graphics: {
        Icon: '/src/components/admin/AdminIcon#AdminIcon',
        Logo: '/src/components/admin/AdminLogo#AdminLogo',
      },
      // Bandeau « Environnement local » en haut de l'administration, jamais affiché en production.
      header: ['/src/components/admin/LocalEnvBanner#LocalEnvBanner'],
      beforeNavLinks: [
        // Lien de retour au tableau de bord, en haut de la nav latérale.
        '/src/components/admin/DashboardLink#DashboardLink',
        // Barre latérale ouverte par défaut (Payload la referme sinon sur tout écran ≤ 1440px).
        '/src/components/admin/DefaultOpenNav#DefaultOpenNav',
      ],
    },
    // Tableau de bord (comme Capitello et Teledok) : un seul bloc pleine largeur
    // qui dispose lui-même ses cartes — articles à gauche, coordonnées à droite.
    dashboard: {
      widgets: [
        {
          slug: 'bitie-dashboard',
          Component: '/src/components/admin/DashboardWidget#DashboardWidget',
          minWidth: 'full',
        },
      ],
      defaultLayout: [{ widgetSlug: 'bitie-dashboard', width: 'full' }],
    },
  },
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: 'fr',
    // La même page sert à la première connexion d'un compte invité et au
    // mot de passe oublié : le titre par défaut ne convenait qu'au second cas.
    translations: {
      fr: { authentication: { resetPassword: 'Créez ou réinitialisez votre mot de passe' } },
    },
  },
  // Ordre = ordre des entrées dans la nav latérale. Site en français uniquement.
  collections: [Articles, Users],
  globals: [Coordonnees],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((feature) => !RETIRES.includes(feature.key)),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    ],
  }),
  // E-mails de l'administration (invitation, mot de passe oublié) envoyés via Resend.
  email: resendEmailAdapter,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: usePostgres
    ? postgresAdapter({
        pool: { connectionString: databaseURI, max: 3 },
        // Les changements de schéma passent par des migrations versionnées
        // (src/migrations), jamais par le « push » interactif de Payload.
        push: false,
        migrationDir: path.resolve(dirname, 'migrations'),
      })
    : sqliteAdapter({ client: { url: databaseURI } }),
  sharp,
  cors: [process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3111'].filter(Boolean),
})
