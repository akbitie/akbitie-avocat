/** Monogramme AKB encerclé du site (même dessin que dans la barre de navigation). */
export function MonogrammeAdmin({ size = 36, color = 'currentColor' }: { size?: number | string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16.5" stroke={color} strokeWidth="0.8" />
      <text x="18" y="21.5" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="8.5" fill={color} letterSpacing="2">
        AKB
      </text>
    </svg>
  )
}

/** Remplace le logo Payload de l'écran de connexion. */
export function AdminLogo() {
  return (
    <span className="graphic-logo bitie-logo">
      <MonogrammeAdmin size={72} />
      <span className="bitie-logo__texte">
        <span className="bitie-logo__nom">Maître Abdoul Kader BITIE</span>
        <span className="bitie-logo__sous-titre">Administration du site</span>
      </span>
    </span>
  )
}

export default AdminLogo
