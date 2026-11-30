import { useId } from 'react'
import type { VisualKind } from '@/lib/shop/catalog'
import { cn } from '@/lib/cn'

/**
 * Original, brand-free product illustrations, used until the owner uploads real photos.
 * No logos or official product imagery: generic device shapes with a purple rim light.
 */
export function DeviceArt({ kind, className }: { kind: VisualKind; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const id = (n: string) => `${uid}-${n}`
  const url = (n: string) => `url(#${id(n)})`
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={cn('h-full w-full', className)}>
      <defs>
        <linearGradient id={id('dark')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2a33" />
          <stop offset="1" stopColor="#0c0c10" />
        </linearGradient>
        <linearGradient id={id('light')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfbfd" />
          <stop offset="1" stopColor="#b9bac6" />
        </linearGradient>
        <linearGradient id={id('screen')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b0d8c" />
          <stop offset="0.55" stopColor="#14082c" />
          <stop offset="1" stopColor="#0a0a12" />
        </linearGradient>
        <linearGradient id={id('rim')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7800ff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#a45cff" />
          <stop offset="1" stopColor="#7800ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('glow')} cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#7800ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7800ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="112" rx="88" ry="78" fill={url('glow')} />
      <ellipse cx="100" cy="182" rx="62" ry="6" fill="#000" opacity="0.5" />
      {kind === 'phone' ? (
        <g>
          <rect x="58" y="18" width="84" height="160" rx="18" fill={url('dark')} />
          <rect x="58.5" y="18.5" width="83" height="159" rx="17.5" fill="none" stroke="#4b4b58" />
          <rect x="64" y="24" width="72" height="148" rx="13" fill={url('screen')} />
          <rect x="88" y="29" width="24" height="7" rx="3.5" fill="#050507" />
          <path
            d="M70 140 Q100 118 130 132"
            stroke="#a45cff"
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />
          <rect x="142" y="56" width="2" height="22" rx="1" fill="#5a5a68" />
        </g>
      ) : null}
      {kind === 'earbuds' ? (
        <g>
          <rect x="52" y="78" width="96" height="86" rx="30" fill={url('light')} />
          <path d="M52 108 H148" stroke="#9a9aa8" strokeWidth="1.5" />
          <circle cx="100" cy="132" r="3" fill="#8a1fff" />
          <path d="M70 76 C70 52 84 44 90 58 L92 80" fill={url('light')} stroke="#a5a6b3" />
          <path d="M130 76 C130 52 116 44 110 58 L108 80" fill={url('light')} stroke="#a5a6b3" />
        </g>
      ) : null}
      {kind === 'tablet' ? (
        <g>
          <rect x="36" y="30" width="128" height="150" rx="14" fill={url('dark')} />
          <rect x="42" y="36" width="116" height="138" rx="9" fill={url('screen')} />
          <circle cx="100" cy="33" r="1.6" fill="#3a3a44" />
        </g>
      ) : null}
      {kind === 'laptop' ? (
        <g>
          <rect x="40" y="46" width="120" height="84" rx="8" fill={url('dark')} />
          <rect x="46" y="52" width="108" height="72" rx="4" fill={url('screen')} />
          <path d="M26 134 H174 L166 146 H34 Z" fill="#c9cad4" />
          <rect x="86" y="134" width="28" height="3" rx="1.5" fill="#9b9ca8" />
        </g>
      ) : null}
      {kind === 'console' ? (
        <g>
          <rect x="70" y="20" width="60" height="160" rx="16" fill={url('dark')} />
          <rect x="70.5" y="20.5" width="59" height="159" rx="15.5" fill="none" stroke="#4b4b58" />
          <rect x="97" y="30" width="6" height="140" rx="3" fill="#7800ff" opacity="0.9" />
          <rect x="97" y="30" width="6" height="140" rx="3" fill="#b98cff" opacity="0.35" />
          <circle cx="84" cy="40" r="3" fill="#3a3a46" />
          <rect x="112" y="150" width="10" height="3" rx="1.5" fill="#3a3a46" />
        </g>
      ) : null}
      {kind === 'controller' ? (
        <g>
          <path
            d="M58 84 C44 84 34 100 30 124 C26 148 36 162 48 160 C58 158 64 144 74 136 H126 C136 144 142 158 152 160 C164 162 174 148 170 124 C166 100 156 84 142 84 Z"
            fill={url('dark')}
            stroke="#4b4b58"
          />
          <circle cx="78" cy="122" r="11" fill="#0b0b10" stroke="#3a3a46" />
          <circle cx="122" cy="122" r="11" fill="#0b0b10" stroke="#3a3a46" />
          <g fill="#b98cff">
            <circle cx="140" cy="100" r="4" />
            <circle cx="150" cy="110" r="4" />
            <circle cx="130" cy="110" r="4" />
            <circle cx="140" cy="120" r="4" opacity="0.6" />
          </g>
          <path d="M52 104 h16 M60 96 v16" stroke="#8a8a98" strokeWidth="4" strokeLinecap="round" />
          <rect x="90" y="92" width="20" height="4" rx="2" fill="#7800ff" />
        </g>
      ) : null}
      {kind === 'handheld' ? (
        <g>
          <rect x="18" y="64" width="34" height="84" rx="16" fill="#5b21b6" />
          <rect x="148" y="64" width="34" height="84" rx="16" fill="#2d2d38" />
          <rect x="46" y="64" width="108" height="84" rx="8" fill={url('dark')} />
          <rect x="52" y="70" width="96" height="72" rx="4" fill={url('screen')} />
          <circle cx="35" cy="90" r="7" fill="#1a1a22" />
          <circle cx="165" cy="118" r="7" fill="#1a1a22" />
          <g fill="#c9c9d4">
            <circle cx="165" cy="84" r="3" />
            <circle cx="172" cy="91" r="3" />
            <circle cx="158" cy="91" r="3" />
            <circle cx="165" cy="98" r="3" />
          </g>
        </g>
      ) : null}
      {kind === 'retro' ? (
        <g>
          <path d="M60 36 H130 L144 50 V172 H60 Z" fill="#b8b8b2" />
          <rect x="70" y="46" width="56" height="4" fill="#8f8f89" />
          <rect x="70" y="54" width="56" height="4" fill="#8f8f89" />
          <rect x="72" y="70" width="60" height="78" rx="4" fill="#a3e635" />
          <rect x="80" y="78" width="20" height="9" rx="2" fill="#1a2e05" />
          <rect x="80" y="122" width="44" height="5" rx="2" fill="#1a2e05" opacity="0.7" />
        </g>
      ) : null}
      {kind === 'box' ? (
        <g>
          <path
            d="M50 70 L100 46 L150 70 V140 L100 164 L50 140 Z"
            fill={url('dark')}
            stroke="#4b4b58"
          />
          <path d="M50 70 L100 94 L150 70 M100 94 V164" stroke="#4b4b58" fill="none" />
          <path d="M75 58 L125 82" stroke="#7800ff" strokeWidth="6" />
        </g>
      ) : null}
      <rect x="40" y="186" width="120" height="1.5" fill={url('rim')} />
    </svg>
  )
}
