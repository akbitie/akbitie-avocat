/**
 * Bandeau d'avertissement en haut de l'administration quand elle tourne en local (adresse
 * officielle du site en localhost) : évite de la confondre avec celle du site en ligne, par
 * exemple en y créant des comptes dont les invitations ne partiraient pas. Jamais affiché en
 * production.
 */
export function LocalEnvBanner() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3111'
  if (new URL(siteUrl).hostname !== 'localhost') return null
  const sendsEmails = Boolean(process.env.RESEND_API_KEY)

  return (
    <div className="bitie-local-banner" role="note">
      <strong>Environnement local</strong> — cette administration n’est pas celle du site en ligne : les articles, coordonnées
      et comptes modifiés ici restent sur cet ordinateur.{!sendsEmails && ' Aucun e-mail n’est envoyé (invitations, mot de passe oublié).'}
    </div>
  )
}

export default LocalEnvBanner
