// app/(auth)/_components/auth-shared.tsx
//
// Shared primitives for the auth pages.
// No 'use client' needed — these are pure JSX with no hooks or browser APIs.
// They get included in the client bundle because their parent forms are Client
// Components, but they themselves have zero runtime cost.

export function AppLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center shrink-0">
        {/* Stacked lines — universal "notes" metaphor */}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="3" y="4"  width="10" height="1.5" rx="0.75" fill="white" />
          <rect x="3" y="7"  width="7"  height="1.5" rx="0.75" fill="white" />
          <rect x="3" y="10" width="8.5" height="1.5" rx="0.75" fill="white" />
        </svg>
      </div>
      <span className="font-display text-sm font-semibold text-gray-900 tracking-tight select-none">
        Notevo
      </span>
    </div>
  )
}

// Official Google G mark — four-path multicolor SVG.
// viewBox="0 0 48 48" is the canonical Google reference size.
export function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0
           14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94
           c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59
           l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6
           c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91
           l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}