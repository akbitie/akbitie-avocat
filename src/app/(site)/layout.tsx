import type { Metadata } from 'next'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import { getCoordonnees } from '@/lib/contenu'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCoordonnees()
  return {
    title: "Maître Abdoul Kader Bitie — Avocat en droit des affaires, des successions, droit public et droit minier",
    description: `Cabinet Abdoul Kader Bitie — Avocat inscrit au Barreau de Bordeaux et au Barreau du Burkina Faso : droit des affaires et fiscalité, successions, droit public des affaires, construction, droit minier. ${c.adresseLigne}. Tél : ${c.telephone}.`,
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { telephone, telHref } = await getCoordonnees()
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter)', background: '#f3f4f6', margin: 0 }}>
        <Navbar telephone={telephone} telHref={telHref} />
        {children}
      </body>
    </html>
  )
}
