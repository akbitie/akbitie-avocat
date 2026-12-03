import { NextResponse, type NextRequest } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FROM } from '@/lib/payloadEmailAdapter'

/**
 * Formulaire « Contacter le cabinet » (src/components/FloatingCTA.tsx) :
 * la demande est envoyée par Resend à l'adresse CONTACT_TO, avec l'adresse
 * du visiteur en « Répondre à ». Rien n'est enregistré sur le site.
 *
 * Anti-spam sans captcha : champ piège invisible, délai minimal de saisie
 * et limite d'envois par adresse IP.
 */

const LIMITES = { prenom: 80, nom: 80, telephone: 40, email: 200, domaine: 120, situation: 5000 }
const DELAI_MIN_MS = 3000
const MAX_PAR_HEURE = 5
const envoisParIp = new Map<string, number[]>()

const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const echapper = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

function tropDEnvois(ip: string): boolean {
  const maintenant = Date.now()
  const recents = (envoisParIp.get(ip) || []).filter((t) => maintenant - t < 3_600_000)
  recents.push(maintenant)
  envoisParIp.set(ip, recents)
  return recents.length > MAX_PAR_HEURE
}

const erreur = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status })

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return erreur('Demande illisible.')
  }

  // Robots : champ piège rempli ou formulaire envoyé trop vite → on fait semblant d'accepter.
  const ouvertA = Number(body.ouvertA)
  if (texte(body.siteWeb, 200) || !ouvertA || Date.now() - ouvertA < DELAI_MIN_MS) {
    return NextResponse.json({ ok: true })
  }

  const prenom = texte(body.prenom, LIMITES.prenom)
  const nom = texte(body.nom, LIMITES.nom)
  const telephone = texte(body.telephone, LIMITES.telephone)
  const email = texte(body.email, LIMITES.email)
  const domaine = texte(body.domaine, LIMITES.domaine)
  const situation = texte(body.situation, LIMITES.situation)

  if (!prenom || !nom || !telephone || !email) return erreur('Merci de remplir les champs obligatoires.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erreur('Adresse e-mail invalide.')
  if (telephone.replace(/\D/g, '').length < 6) return erreur('Numéro de téléphone invalide.')

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'inconnue'
  if (tropDEnvois(ip)) return erreur('Trop de demandes envoyées. Merci de réessayer plus tard ou d’appeler le cabinet.', 429)

  const destinataire = process.env.CONTACT_TO
  const cle = process.env.RESEND_API_KEY
  const sujet = `Demande de contact — ${prenom} ${nom}${domaine ? ` (${domaine})` : ''}`
  const lignes: [string, string][] = [
    ['Nom', `${prenom} ${nom}`],
    ['Téléphone', telephone],
    ['E-mail', email],
    ['Domaine', domaine || 'Non précisé'],
  ]
  const text = [
    'Nouvelle demande envoyée depuis le formulaire du site.',
    '',
    ...lignes.map(([k, v]) => `${k} : ${v}`),
    '',
    'Situation :',
    situation || '(non renseignée)',
    '',
    'Répondez directement à ce message pour écrire à la personne.',
  ].join('\n')
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#252b35;line-height:1.55">
<p>Nouvelle demande envoyée depuis le formulaire du site.</p>
<table style="border-collapse:collapse">${lignes
    .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#788090">${k}</td><td style="padding:4px 0"><strong>${echapper(v)}</strong></td></tr>`)
    .join('')}</table>
<p style="margin:18px 0 6px;color:#788090">Situation :</p>
<p style="white-space:pre-wrap;margin:0">${echapper(situation || '(non renseignée)')}</p>
<p style="margin-top:24px;font-size:12px;color:#788090">Répondez directement à ce message pour écrire à la personne.</p>
</div>`

  if (!cle || !destinataire) {
    console.warn('[contact] RESEND_API_KEY ou CONTACT_TO manquante — demande non envoyée.')
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[contact] (dev) ${sujet}\n${text}`)
      return NextResponse.json({ ok: true })
    }
    return erreur('L’envoi est momentanément indisponible. Merci d’appeler le cabinet.', 503)
  }

  const { error } = await new Resend(cle).emails.send({
    from: EMAIL_FROM,
    to: destinataire.split(',').map((a) => a.trim()).filter(Boolean),
    replyTo: email,
    subject: sujet,
    html,
    text,
  })
  if (error) {
    console.error('[contact] Échec d’envoi Resend', error)
    return erreur('L’envoi a échoué. Merci de réessayer ou d’appeler le cabinet.', 502)
  }
  return NextResponse.json({ ok: true })
}
