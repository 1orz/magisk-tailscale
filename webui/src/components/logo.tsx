import { useId } from "react"

import { cn } from "@/lib/utils"

// Logo is the module's mark: a masquerade mask (Magisk) whose eyes and
// bridge are the middle row of a tailnet's dot grid. The same drawing as
// docs/images/logo.svg and public/favicon.svg.
export function Logo({ className }: { className?: string }) {
  const id = useId()
  const bg = `${id}-bg`
  const mask = `${id}-mask`
  return (
    <svg viewBox="0 0 512 512" aria-hidden className={cn("size-8 shrink-0", className)}>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#143A32" />
          <stop offset="1" stopColor="#091613" />
        </linearGradient>
        <linearGradient id={mask} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#46F2C6" />
          <stop offset="1" stopColor="#00A98A" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill={`url(#${bg})`} />
      <g fill="#EFFFF9">
        <circle cx="156" cy="138" r="30" opacity=".28" />
        <circle cx="256" cy="138" r="30" opacity=".28" />
        <circle cx="356" cy="138" r="30" opacity=".28" />
        <circle cx="156" cy="368" r="30" opacity=".28" />
        <circle cx="256" cy="368" r="30" />
        <circle cx="356" cy="368" r="30" opacity=".28" />
      </g>
      <path
        fill={`url(#${mask})`}
        fillRule="evenodd"
        d="M256 210C286 192 322 180 362 180C408 180 446 194 470 212C468 262 440 304 396 316C356 326 316 318 292 302C278 293 266 288 256 288C246 288 234 293 220 302C196 318 156 326 116 316C72 304 44 262 42 212C66 194 104 180 150 180C190 180 226 192 256 210ZM202 258Q152 204 104 236Q150 296 202 258ZM310 258Q360 204 408 236Q362 296 310 258Z"
      />
      <circle cx="256" cy="249" r="22" fill="#EFFFF9" />
    </svg>
  )
}
