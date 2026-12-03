/** Adresse officielle du site, sans « / » final (NEXT_PUBLIC_SITE_URL). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3111').replace(/\/+$/, '')

/**
 * Vrai seulement sur un vrai nom de domaine : ni en local, ni sur une adresse
 * technique (*.vercel.app, *.cleverapps.io), qui ne doivent jamais être indexées.
 */
export const SITE_INDEXABLE = (() => {
  const host = new URL(SITE_URL).hostname
  return host !== 'localhost' && !host.endsWith('.vercel.app') && !host.endsWith('.cleverapps.io')
})()
