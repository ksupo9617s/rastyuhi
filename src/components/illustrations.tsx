interface IllustrationProps {
  className?: string
}

export function HeaderSprig({ className }: IllustrationProps) {
  return (
    <svg className={className} viewBox="0 0 88 48" fill="none" aria-hidden="true">
      <path d="M12 40c10-18 22-26 38-28" stroke="#3E5C4B" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="28" cy="24" rx="11" ry="5" transform="rotate(-32 28 24)" fill="#E4ECE4" />
      <ellipse cx="46" cy="16" rx="12" ry="5.2" transform="rotate(18 46 16)" fill="#3E5C4B" opacity="0.85" />
      <ellipse cx="58" cy="28" rx="9" ry="4.2" transform="rotate(-12 58 28)" fill="#C86D51" opacity="0.7" />
    </svg>
  )
}

export function EmptyShelfArt({ className }: IllustrationProps) {
  return (
    <svg className={className} viewBox="0 0 240 180" fill="none" aria-hidden="true">
      <ellipse cx="120" cy="158" rx="78" ry="10" fill="#E4ECE4" />
      <rect x="38" y="118" width="164" height="10" rx="5" fill="#3E5C4B" opacity="0.18" />
      <path d="M86 118c0-18 10-34 34-34s34 16 34 34" fill="#FDFBF7" />
      <path d="M92 118h56l-6 28c-1 5-5 8-10 8h-24c-5 0-9-3-10-8l-6-28Z" fill="#E8D9C8" />
      <ellipse cx="120" cy="118" rx="30" ry="7" fill="#CDB79A" />
      <path d="M120 112V78" stroke="#3E5C4B" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="104" cy="86" rx="16" ry="7" transform="rotate(-36 104 86)" fill="#3E5C4B" />
      <ellipse cx="136" cy="80" rx="17" ry="7.5" transform="rotate(30 136 80)" fill="#6E8B74" />
      <ellipse cx="120" cy="68" rx="8" ry="13" fill="#3E5C4B" />
    </svg>
  )
}

export function EmptyTasksArt({ className }: IllustrationProps) {
  return (
    <svg className={className} viewBox="0 0 240 180" fill="none" aria-hidden="true">
      <circle cx="120" cy="92" r="62" fill="#E4ECE4" />
      <path d="M78 128c18-8 66-8 84 0" stroke="#3E5C4B" strokeWidth="2" opacity="0.2" />
      <path d="M118 126V78" stroke="#3E5C4B" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="100" cy="90" rx="18" ry="8" transform="rotate(-38 100 90)" fill="#3E5C4B" />
      <ellipse cx="138" cy="84" rx="19" ry="8.5" transform="rotate(32 138 84)" fill="#6E8B74" />
      <path d="M104 118h32l-4 22c-.6 3.4-3.4 5.8-6.8 5.8h-10.4c-3.4 0-6.2-2.4-6.8-5.8l-4-22Z" fill="#F7F4EE" />
      <ellipse cx="120" cy="118" rx="18" ry="4.5" fill="#CDB79A" />
      <circle cx="164" cy="62" r="16" fill="#3E5C4B" />
      <path d="M157 62.5 162 68l10-12" stroke="#F7F4EE" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PlantPlaceholderArt({
  className,
  bleed = false,
}: IllustrationProps & { bleed?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 160 160" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="160" height="160" rx={bleed ? 0 : 28} fill="#E4ECE4" />
      <ellipse cx="80" cy="132" rx="36" ry="7" fill="#3E5C4B" opacity="0.08" />
      <path d="M80 108V68" stroke="#3E5C4B" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="64" cy="78" rx="16" ry="7" transform="rotate(-34 64 78)" fill="#3E5C4B" />
      <ellipse cx="97" cy="72" rx="17" ry="7.4" transform="rotate(28 97 72)" fill="#6E8B74" />
      <ellipse cx="80" cy="58" rx="8" ry="13" fill="#3E5C4B" />
      <path d="M58 108h44l-5 24c-.7 3.6-3.8 6.2-7.5 6.2H70.5c-3.7 0-6.8-2.6-7.5-6.2L58 108Z" fill="#F7F4EE" />
      <ellipse cx="80" cy="108" rx="24" ry="5.5" fill="#CDB79A" />
    </svg>
  )
}

export function ChatArt({ className }: IllustrationProps) {
  return (
    <svg className={className} viewBox="0 0 240 180" fill="none" aria-hidden="true">
      <rect x="36" y="38" width="108" height="72" rx="24" fill="#E4ECE4" />
      <rect x="96" y="78" width="108" height="64" rx="22" fill="#3E5C4B" />
      <circle cx="68" cy="74" r="6" fill="#3E5C4B" opacity="0.35" />
      <circle cx="90" cy="74" r="6" fill="#3E5C4B" opacity="0.35" />
      <circle cx="112" cy="74" r="6" fill="#3E5C4B" opacity="0.35" />
      <path d="M124 108h52" stroke="#F7F4EE" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <path d="M124 122h34" stroke="#E4ECE4" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="58" cy="142" rx="16" ry="7" transform="rotate(-30 58 142)" fill="#3E5C4B" opacity="0.8" />
      <ellipse cx="78" cy="136" rx="14" ry="6" transform="rotate(24 78 136)" fill="#C86D51" opacity="0.75" />
    </svg>
  )
}

export function IdentifyArt({ className }: IllustrationProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="8" y="12" width="32" height="24" rx="8" fill="#E4ECE4" />
      <circle cx="24" cy="24" r="7" stroke="#3E5C4B" strokeWidth="2" />
      <circle cx="33" cy="17" r="1.6" fill="#C86D51" />
      <path d="M18 34c2-4 10-4 12 0" stroke="#3E5C4B" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
