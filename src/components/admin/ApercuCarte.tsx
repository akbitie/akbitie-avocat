'use client'

import { useFormFields } from '@payloadcms/ui'
import { urlCarte } from '@/lib/geocodage'

/**
 * Aperçu, dans l'administration, de la carte affichée dans la section Contact
 * du site. La position est recalculée à chaque enregistrement d'une nouvelle
 * adresse : l'aperçu montre donc toujours la dernière adresse enregistrée.
 */
export function ApercuCarte() {
  const latitude = useFormFields(([fields]) => fields.latitude?.value)
  const longitude = useFormFields(([fields]) => fields.longitude?.value)
  const libelle = useFormFields(([fields]) => fields.adresseCarte?.value)

  const localisee = typeof latitude === 'number' && typeof longitude === 'number'

  return (
    <div className="field-type bitie-carte">
      <div className="bitie-carte__label">Carte du site</div>
      {localisee ? (
        <>
          <iframe title="Aperçu de la carte" src={urlCarte(latitude, longitude)} loading="lazy" />
          <p className="bitie-carte__aide">
            Position enregistrée : <strong>{String(libelle || '')}</strong>. Après un changement d’adresse, la carte se met à jour
            à l’enregistrement.
          </p>
        </>
      ) : (
        <p className="bitie-carte__aide">La carte apparaîtra ici après l’enregistrement de l’adresse.</p>
      )}
    </div>
  )
}

export default ApercuCarte
