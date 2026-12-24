export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="CredRise">
      <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="18" fill={dark ? '#e7fe9c' : '#100f0f'} />
        <path d="M16 42l12-12 8 8 14-16" fill="none" stroke={dark ? '#100f0f' : '#e7fe9c'} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${dark ? 'text-paper' : 'text-ink'}`}>
        Cred<span className={dark ? 'text-lime' : ''}>Rise</span>
      </span>
    </span>
  )
}
