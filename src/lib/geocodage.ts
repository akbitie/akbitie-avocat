/**
 * Position d'une adresse française sur la carte, par le service de géocodage
 * public de l'IGN (Géoplateforme, successeur de l'« API Adresse » de
 * data.gouv.fr) : gratuit, sans clé, limité à 50 requêtes par seconde. Appelé
 * seulement quand l'adresse du cabinet change (voir src/globals/Coordonnees.ts).
 */
const ENDPOINT = 'https://data.geopf.fr/geocodage/search'

/** En dessous de ce score (0 à 1), l'adresse trouvée est trop incertaine pour être affichée. */
const SCORE_MIN = 0.5

export type Position = { latitude: number; longitude: number; libelle: string }

export class AdresseIntrouvable extends Error {}

export async function geocoder(rue: string, codePostal: string, ville: string): Promise<Position> {
  const url = new URL(ENDPOINT)
  url.searchParams.set('q', `${rue} ${codePostal} ${ville}`)
  url.searchParams.set('index', 'address')
  url.searchParams.set('limit', '1')
  if (/^\d{5}$/.test(codePostal)) url.searchParams.set('postcode', codePostal)

  const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`Géocodage : réponse ${res.status}`)
  const data = (await res.json()) as {
    features?: { geometry: { coordinates: [number, number] }; properties: { label: string; score: number } }[]
  }
  const resultat = data.features?.[0]
  if (!resultat || resultat.properties.score < SCORE_MIN) throw new AdresseIntrouvable()

  const [longitude, latitude] = resultat.geometry.coordinates
  return { latitude, longitude, libelle: resultat.properties.label }
}

/** Adresse de la carte OpenStreetMap intégrée (section Contact et aperçu de l'administration). */
export function urlCarte(latitude: number, longitude: number): string {
  const d = 0.005
  const bbox = [longitude - d, latitude - d, longitude + d, latitude + d].map((n) => n.toFixed(4)).join(',')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude.toFixed(4)}%2C${longitude.toFixed(4)}`
}
