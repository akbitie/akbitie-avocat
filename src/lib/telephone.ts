/**
 * Numéros saisis dans l'administration : affichés tels quels sur le site,
 * convertis ici pour les liens « tel: ».
 *   « 06 14 57 37 26 »   → +33614573726
 *   « +226 45 37 93 30 » → +22645379330
 *   « 00226 45 37 93 30 » → +22645379330
 */
export function lienTel(numero: string): string {
  const brut = numero.trim()
  const chiffres = brut.replace(/\D/g, '')
  if (brut.startsWith('+')) return `tel:+${chiffres}`
  if (chiffres.startsWith('00')) return `tel:+${chiffres.slice(2)}`
  if (chiffres.length === 10 && chiffres.startsWith('0')) return `tel:+33${chiffres.slice(1)}`
  return `tel:${chiffres}`
}

/** Validation du champ dans l'administration : `true` ou le message d'erreur. */
export function validerTelephone(value: unknown, required: boolean): true | string {
  if (typeof value !== 'string' || !value.trim()) return required ? 'Ce numéro est obligatoire.' : true
  if (!/^[+\d][\d\s.()-]*$/.test(value.trim())) return 'Chiffres, espaces et « + » uniquement.'
  const n = value.replace(/\D/g, '').length
  if (n < 8 || n > 15) return 'Numéro incomplet ou trop long.'
  return true
}
