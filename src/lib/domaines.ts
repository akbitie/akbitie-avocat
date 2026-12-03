/**
 * Domaines auxquels un article de « Ressources juridiques » peut être rattaché.
 * L'étiquette est affichée sur les cartes et en tête de chaque article ; la clé
 * est enregistrée dans la base (ne pas la modifier une fois des articles publiés).
 */
export const DOMAINES = {
  affaires: 'Droit des affaires et fiscalité',
  successions: 'Droit des successions',
  public: 'Droit public des affaires',
  construction: 'Droit de la construction',
  minier: 'Droit minier',
} as const

export type DomaineId = keyof typeof DOMAINES

export const domaineLabel = (id: string | null | undefined): string =>
  id && id in DOMAINES ? DOMAINES[id as DomaineId] : ''
