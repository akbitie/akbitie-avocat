import React from 'react'
import type { CoordonneesView } from '@/lib/contenu'

export default function Contact({ c }: { c: CoordonneesView }) {
  return (
    <section id="contact" style={{ background: '#252b35', padding: '7rem 0' }}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid-2col" style={{ gap: '4rem', alignItems: 'center' }}>

          <div>
            {/* La carte a exactement la taille du cadre : rien ne doit dépasser dessous. Une bande opaque, posée
                par-dessus le bas de la carte, masque la bande OSM « Signaler un problème / Faire un don » et porte le
                crédit obligatoire (licence ODbL). Avant (corrigé le 16/12/2026), l'iframe dépassait de 64 px sous son
                cadre : une fois la carte déplacée, les clics partaient vers ses liens cachés. */}
            <div style={{ position: 'relative', overflow: 'hidden', minHeight: '404px', borderRadius: '2px' }}>
              {c.carte && <iframe
                title={`Localisation cabinet BITIE — ${c.ville}`}
                src={c.carte}
                style={{ width: '100%', height: '100%', border: 'none', position: 'absolute', inset: 0, filter: 'hue-rotate(200deg) saturate(0.7) brightness(0.85)' }}
                loading="lazy"
              />}
              {c.carte && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '-1px', zIndex: 1, height: '45px', background: '#252b35', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.6rem', color: 'rgba(243,244,246,0.40)', textDecoration: 'none' }}>
                    © OpenStreetMap
                  </a>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3" style={{ marginBottom: '1.5rem' }}>
              <div style={{ width: '28px', height: '1px', background: '#5a7a96' }} />
              <span style={{ fontSize: '0.58rem', letterSpacing: '0.25em', color: '#5a7a96', textTransform: 'uppercase' }}>Contact</span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', fontWeight: 400, color: '#f3f4f6', margin: '0 0 2.5rem', lineHeight: 1.18 }}>
              Parlons de<br />
              <em style={{ color: '#5a7a96', fontStyle: 'italic' }}>votre situation</em>
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>

              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'flex-start' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a7a96" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px', flexShrink: 0 }}>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                <div>
                  <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', color: 'rgba(243,244,246,0.35)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>{c.adresse2Lignes.length > 0 ? `Adresse — ${c.ville}` : 'Adresse'}</div>
                  <div style={{ fontSize: '0.82rem', color: '#f3f4f6', lineHeight: 1.55 }}>
                    {c.rue}<br />{c.complement && <>{c.complement}<br /></>}{c.codePostal} {c.ville}
                  </div>
                </div>
              </div>

              {c.adresse2Lignes.length > 0 && (
                <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'flex-start' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a7a96" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px', flexShrink: 0 }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                  <div>
                    <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', color: 'rgba(243,244,246,0.35)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>{c.adresse2Libelle ? `Adresse — ${c.adresse2Libelle}` : 'Seconde adresse'}</div>
                    <div style={{ fontSize: '0.82rem', color: '#f3f4f6', lineHeight: 1.55 }}>
                      {c.adresse2Lignes.map((ligne, i) => <React.Fragment key={i}>{i > 0 && <br />}{ligne}</React.Fragment>)}
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'flex-start' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a7a96" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px', flexShrink: 0 }}>
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.58 3.4 2 2 0 0 1 3.55 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.66a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
                <div>
                  <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', color: 'rgba(243,244,246,0.35)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>Téléphone</div>
                  <a href={c.telHref} style={{ fontSize: '0.82rem', color: '#f3f4f6', textDecoration: 'none' }}>{c.telephone}</a>
                  {c.telephone2 && c.tel2Href && <>
                    <br />
                    <a href={c.tel2Href} style={{ fontSize: '0.82rem', color: 'rgba(243,244,246,0.60)', textDecoration: 'none' }}>{c.telephone2}</a>
                    {c.telephone2Libelle && <span style={{ fontSize: '0.72rem', color: 'rgba(243,244,246,0.40)' }}> ({c.telephone2Libelle})</span>}
                  </>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'flex-start' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a7a96" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px', flexShrink: 0 }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <div>
                  <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', color: 'rgba(243,244,246,0.35)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>Courriel</div>
                  <a href={`mailto:${c.email}`} style={{ fontSize: '0.82rem', color: '#f3f4f6', textDecoration: 'none' }}>{c.email}</a>
                </div>
              </div>

            </div>

            <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(243,244,246,0.08)' }}>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a href={c.telHref} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
                  background: '#5a7a96', color: '#f3f4f6',
                  padding: '1rem 2.2rem', textDecoration: 'none',
                  fontSize: '0.70rem', letterSpacing: '0.14em', textTransform: 'uppercase',
                }}>
                  Appeler le cabinet
                </a>
                <a href={`mailto:${c.email}`} style={{
                  display: 'inline-flex', alignItems: 'center',
                  border: '1px solid rgba(243,244,246,0.25)', color: 'rgba(243,244,246,0.70)',
                  padding: '1rem 2.2rem', textDecoration: 'none',
                  fontSize: '0.70rem', letterSpacing: '0.14em', textTransform: 'uppercase',
                }}>
                  Écrire un email
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
