import { Button } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import type { PayloadRequest } from 'payload'

type WidgetProps = {
  permissions?: { collections?: Record<string, { create?: boolean }> }
  req: PayloadRequest
}

const ICONS = {
  // Document
  articles: (
    <>
      <path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v4h4" />
      <path d="M8.5 11.5h7M8.5 14.5h7M8.5 17.5h4" />
    </>
  ),
  // Repère de carte
  coordonnees: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
}

function Picto({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="bitie-widget__stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one)

/**
 * Tableau de bord de l'administration, sur le modèle de Capitello et Teledok :
 * les articles en bloc principal à gauche, les coordonnées à droite. Un seul
 * widget pleine largeur — voir `admin.dashboard` dans payload.config.ts ; mise
 * en forme dans src/app/(payload)/custom.scss.
 */
export async function DashboardWidget({ permissions, req }: WidgetProps) {
  const { payload } = req
  const adminRoute = payload.config.routes.admin

  const [articles, enLigne, coordonnees] = await Promise.all([
    payload.count({ collection: 'articles' }),
    payload.count({ collection: 'articles', where: { _status: { equals: 'published' } } }),
    payload.findGlobal({ slug: 'coordonnees', depth: 0 }),
  ])
  const brouillons = articles.totalDocs - enLigne.totalDocs
  const canCreate = Boolean(permissions?.collections?.articles?.create)
  const coordonneesHref = formatAdminURL({ adminRoute, path: '/globals/coordonnees' })

  return (
    <div className="bitie-dashboard">
      <section className="bitie-widget bitie-widget--hero bitie-widget--articles">
        <div className="bitie-widget__badge">
          <Picto name="articles" />
        </div>
        <div className="bitie-widget__body">
          <h2 className="bitie-widget__title">Ressources juridiques</h2>
          <p className="bitie-widget__text">
            Rédigez, modifiez ou retirez vos articles. Un article publié apparaît aussitôt sur la page Ressources ; les six plus
            récents sont aussi repris sur la page d’accueil. Un brouillon reste invisible sur le site.
          </p>
          <div className="bitie-widget__stats">
            <Stat value={articles.totalDocs} label={plural(articles.totalDocs, 'article', 'articles')} />
            <Stat value={enLigne.totalDocs} label="en ligne" />
            <Stat value={brouillons} label={plural(brouillons, 'brouillon', 'brouillons')} />
          </div>
        </div>
        <div className="bitie-widget__actions">
          {canCreate && (
            <Button el="link" to={formatAdminURL({ adminRoute, path: '/collections/articles/create' })} buttonStyle="primary">
              Écrire un article
            </Button>
          )}
          <Button el="link" to={formatAdminURL({ adminRoute, path: '/collections/articles' })} buttonStyle="secondary">
            Voir tous les articles
          </Button>
        </div>
      </section>

      <section className="card card--has-onclick bitie-widget bitie-widget--card" id="card-coordonnees">
        <div className="bitie-widget__badge bitie-widget__badge--sm">
          <Picto name="coordonnees" />
        </div>
        <h3 className="card__title">Coordonnées</h3>
        <p className="bitie-widget__text">
          {coordonnees?.rue ? (
            <>
              {coordonnees.rue}
              <br />
              {coordonnees.codePostal} {coordonnees.ville}
              <br />
              {coordonnees.adresse2 ? (
                <>
                  {String(coordonnees.adresse2).split(/\r?\n/).join(' ')}
                  <br />
                </>
              ) : null}
              {coordonnees.telephone}
              {coordonnees.telephone2 ? (
                <>
                  <br />
                  {coordonnees.telephone2}
                </>
              ) : null}
            </>
          ) : (
            'Adresse, téléphones et e-mail du cabinet, avec la carte.'
          )}
        </p>
        <span className="bitie-widget__lien">Modifier les coordonnées</span>
        <Button aria-label="Modifier les coordonnées" buttonStyle="none" className="card__click" el="link" to={coordonneesHref} />
      </section>
    </div>
  )
}

export default DashboardWidget
