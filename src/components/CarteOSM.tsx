'use client'

import { useEffect, useRef } from 'react'

// Carte OpenStreetMap intégrée. Depuis fin 2026, la carte d'openstreetmap.org est dessinée par MapLibre
// (canvas WebGL). Si elle démarre pendant que la page est cachée (onglet en arrière-plan, onglet restauré…),
// MapLibre prend une taille de secours de 400 × 300 px et ignore le premier signal de redimensionnement :
// le plan reste figé dans le coin haut gauche du cadre, le reste en gris foncé (vu sur Geffard le 18/12/2026).
// Remède : quand la carte devient visible, on élargit l'iframe de 1 px puis on la remet à 100 %, avec un
// léger différé, ce qui oblige MapLibre à relire la vraie taille du cadre.
export default function CarteOSM({ src, title, filtre = 'saturate(0.7) sepia(0.12)', differee = false }: {
  src: string
  title: string
  filtre?: string
  differee?: boolean
}) {
  const ref = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const f = ref.current
    if (!f) return
    const minuteries: number[] = []
    const largeur = (w: string) => () => {
      if (document.visibilityState === 'visible' && f.offsetWidth) f.style.width = w
    }
    const recaler = () => {
      if (document.visibilityState !== 'visible') return
      minuteries.push(window.setTimeout(largeur('calc(100% + 1px)'), 400))
      minuteries.push(window.setTimeout(largeur('100%'), 1200))
    }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) recaler() })
    io.observe(f)
    f.addEventListener('load', recaler)
    document.addEventListener('visibilitychange', recaler)
    return () => {
      io.disconnect()
      f.removeEventListener('load', recaler)
      document.removeEventListener('visibilitychange', recaler)
      minuteries.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  return (
    <iframe
      ref={ref}
      title={title}
      src={src}
      loading={differee ? 'lazy' : undefined}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', filter: filtre }}
    />
  )
}
