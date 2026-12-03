import type { MetadataRoute } from 'next'
import { getArticles } from '@/lib/contenu'
import { SITE_URL } from '@/lib/siteUrl'

// Régénéré à chaque modification dans l'administration (revalidateSite) et,
// par sécurité, au plus tard toutes les heures.
export const revalidate = 3600

/** /sitemap.xml : pages du site et articles publiés des Ressources juridiques. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles()
  const dernierArticle = articles[0]?.date ? new Date(articles[0].date) : undefined

  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/ressources`, lastModified: dernierArticle, changeFrequency: 'weekly', priority: 0.8 },
    ...articles.map((a) => ({
      url: `${SITE_URL}/ressources/${a.slug}`,
      lastModified: a.date ? new Date(a.date) : undefined,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
    { url: `${SITE_URL}/mentions-legales`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/politique-confidentialite`, changeFrequency: 'yearly', priority: 0.2 },
  ]
}
