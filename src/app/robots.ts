import type { MetadataRoute } from 'next'
import { SITE_INDEXABLE, SITE_URL } from '@/lib/siteUrl'

/**
 * /robots.txt : sur le domaine officiel, tout le site public est ouvert aux
 * moteurs de recherche, sauf l'administration ; ailleurs (maquette, local), rien.
 */
export default function robots(): MetadataRoute.Robots {
  if (!SITE_INDEXABLE) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/BO', '/api/', '/bo-verify'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
