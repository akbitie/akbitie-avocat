import Hero from '@/components/Hero'
import StatsBar from '@/components/StatsBar'
import Cabinet from '@/components/Cabinet'
import Domaines from '@/components/Domaines'
import Citation from '@/components/Citation'
import Honoraires from '@/components/Honoraires'
import Ressources from '@/components/Ressources'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import FloatingCTA from '@/components/FloatingCTA'
import { getArticles, getCoordonnees } from '@/lib/contenu'

export default async function Home() {
  const [c, articles] = await Promise.all([getCoordonnees(), getArticles(6)])
  return (
    <>
      <Hero ville={c.ville} rue={c.rue} telHref={c.telHref} /><StatsBar telephone={c.telephone} /><Cabinet ville={c.ville} /><Domaines /><Citation />
      <Honoraires /><Ressources articles={articles} /><Contact c={c} /><Footer c={c} />
      <FloatingCTA />
    </>
  )
}
