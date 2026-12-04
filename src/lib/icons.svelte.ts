import iconSpriteUrl from '@gitlab/svgs/dist/icons.svg?url'
import type { Snippet } from 'svelte'
import { SvelteMap } from 'svelte/reactivity'

export type IconSize = number | string

export type SvgStrokeLinecap = 'butt' | 'round' | 'square'
export type SvgStrokeLinejoin = 'miter' | 'round' | 'bevel'

export type SvgIconDefinition =
  | {
      /** Raw SVG markup (either inner SVG elements or a complete `<svg>...</svg>`). */
      svg: string
      viewBox?: string
      fill?: string
      stroke?: string
      strokeWidth?: number | string
      strokeLinecap?: SvgStrokeLinecap
      strokeLinejoin?: SvgStrokeLinejoin
    }
  | {
      /** One or more SVG `<path d="...">` strings (XSS-safe structured geometry). */
      path: string | readonly string[]
      viewBox?: string
      fill?: string
      stroke?: string
      strokeWidth?: number | string
      strokeLinecap?: SvgStrokeLinecap
      strokeLinejoin?: SvgStrokeLinejoin
    }
  | {
      /** External SVG sprite `<use href>` reference (for example `/icons.svg#bolt`). */
      href: string
    }
  | {
      /** External `.svg` asset URL or `data:image/svg+xml,...` URL. */
      src: string
      /**
       * `'mask'` (default) tints monochrome SVGs with `currentColor` via CSS `mask-image`.
       * `'image'` renders via `<img>` to preserve multi-color SVG brand marks.
       */
      mode?: 'mask' | 'image'
    }

export type IconSource = string | SvgIconDefinition | Snippet

export type ResolvedIcon =
  | {
      kind: 'href'
      href: string
    }
  | {
      kind: 'paths'
      paths: readonly string[]
      viewBox: string
      fill: string
      stroke?: string
      strokeWidth?: number | string
      strokeLinecap?: SvgStrokeLinecap
      strokeLinejoin?: SvgStrokeLinejoin
    }
  | {
      kind: 'inline-svg'
      content: string
      viewBox: string
      fill: string
      stroke?: string
      strokeWidth?: number | string
      strokeLinecap?: SvgStrokeLinecap
      strokeLinejoin?: SvgStrokeLinejoin
      fillRule?: 'nonzero' | 'evenodd' | 'inherit'
      clipRule?: string
    }
  | {
      kind: 'mask'
      src: string
    }
  | {
      kind: 'image'
      src: string
    }
  | {
      kind: 'snippet'
      snippet: Snippet
    }

const customIconRegistry = new SvelteMap<string, IconSource>()

export function registerIcon(name: string, icon: IconSource): void {
  const key = name.trim()
  if (!key) return
  customIconRegistry.set(key, icon)
}

export function registerIcons(icons: Record<string, IconSource>): void {
  for (const [name, icon] of Object.entries(icons)) {
    registerIcon(name, icon)
  }
}

export function unregisterIcon(name: string): boolean {
  return customIconRegistry.delete(name.trim())
}

export function clearRegisteredIcons(): void {
  customIconRegistry.clear()
}

export function isEmptyIcon(
  icon: IconSource | false | null | undefined,
): icon is false | null | undefined | '' {
  return (
    icon === undefined ||
    icon === null ||
    icon === false ||
    (typeof icon === 'string' && icon.trim() === '')
  )
}

function isSafeIconUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase()
  if (!normalized) return false
  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  ) {
    return false
  }
  return true
}

function sanitizeSvgMarkup(markup: string): string {
  return markup
    .replace(
      /<(script|foreignObject|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi,
      '',
    )
    .replace(/<(script|foreignObject|iframe|object|embed)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s+(href|xlink:href|src|action|formaction)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi,
      ' $1="#"',
    )
    .replace(/@import\b[^;]*;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
}

function readAttr(attrs: string, name: string): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = attrs.match(
    new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'),
  )
  return match ? (match[1] ?? match[2]) : undefined
}

function parseSvgMarkup(
  raw: string,
  overrides?: {
    viewBox?: string
    fill?: string
    stroke?: string
    strokeWidth?: number | string
    strokeLinecap?: SvgStrokeLinecap
    strokeLinejoin?: SvgStrokeLinejoin
  },
): ResolvedIcon {
  const cleaned = raw
    .trim()
    .replace(/^\uFEFF/, '')
    .replace(/^<\?xml[\s\S]*?\?>\s*/i, '')
    .replace(/^<!DOCTYPE[\s\S]*?>\s*/i, '')
    .replace(/^(?:<!--[\s\S]*?-->\s*)+/, '')
    .trim()

  const svgMatch = cleaned.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>$/i)
  if (!svgMatch) {
    const stroke = overrides?.stroke
    const defaultFill =
      stroke && stroke !== 'none' ? 'none' : 'currentColor'

    return {
      kind: 'inline-svg',
      content: sanitizeSvgMarkup(cleaned),
      viewBox: overrides?.viewBox ?? '0 0 24 24',
      fill: overrides?.fill ?? defaultFill,
      stroke,
      strokeWidth: overrides?.strokeWidth,
      strokeLinecap: overrides?.strokeLinecap,
      strokeLinejoin: overrides?.strokeLinejoin,
    }
  }

  const rootAttrs = svgMatch[1] ?? ''
  const inner = sanitizeSvgMarkup(svgMatch[2] ?? '')

  const rawViewBox = readAttr(rootAttrs, 'viewBox')
  let inferredViewBox = rawViewBox
  if (!inferredViewBox) {
    const w = parseFloat(readAttr(rootAttrs, 'width') ?? '')
    const h = parseFloat(readAttr(rootAttrs, 'height') ?? '')
    inferredViewBox =
      Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0
        ? `0 0 ${w} ${h}`
        : '0 0 24 24'
  }

  const rawFill = readAttr(rootAttrs, 'fill')
  const rawStroke = readAttr(rootAttrs, 'stroke')
  const rawStrokeWidth = readAttr(rootAttrs, 'stroke-width')
  const rawStrokeLinecap = readAttr(rootAttrs, 'stroke-linecap') as
    | SvgStrokeLinecap
    | undefined
  const rawStrokeLinejoin = readAttr(rootAttrs, 'stroke-linejoin') as
    | SvgStrokeLinejoin
    | undefined
  const rawFillRule = readAttr(rootAttrs, 'fill-rule') as
    | 'nonzero'
    | 'evenodd'
    | 'inherit'
    | undefined
  const rawClipRule = readAttr(rootAttrs, 'clip-rule')

  const stroke = overrides?.stroke ?? rawStroke
  const fill =
    overrides?.fill ??
    rawFill ??
    (stroke && stroke !== 'none' ? 'none' : 'currentColor')

  return {
    kind: 'inline-svg',
    content: inner,
    viewBox: overrides?.viewBox ?? inferredViewBox,
    fill,
    stroke,
    strokeWidth: overrides?.strokeWidth ?? rawStrokeWidth,
    strokeLinecap: overrides?.strokeLinecap ?? rawStrokeLinecap,
    strokeLinejoin: overrides?.strokeLinejoin ?? rawStrokeLinejoin,
    fillRule: rawFillRule,
    clipRule: rawClipRule,
  }
}

function isSvgAssetUrl(value: string): boolean {
  if (value.startsWith('data:image/svg+xml')) return true
  if (
    value.startsWith('blob:') ||
    value.startsWith('/') ||
    value.startsWith('./') ||
    value.startsWith('../') ||
    /^https?:\/\//i.test(value)
  ) {
    return true
  }
  const withoutQuery = value.split(/[?#]/)[0]
  return withoutQuery.toLowerCase().endsWith('.svg')
}

export function resolveIcon(
  source: IconSource | false | null | undefined,
  visited: Set<string> = new Set(),
): ResolvedIcon | null {
  if (isEmptyIcon(source)) return null

  if (typeof source === 'function') {
    return { kind: 'snippet', snippet: source }
  }

  if (typeof source === 'object') {
    if ('href' in source) {
      const href = source.href.trim()
      if (!href || !isSafeIconUrl(href)) return null
      return { kind: 'href', href }
    }

    if ('src' in source) {
      const src = source.src.trim()
      if (!src || !isSafeIconUrl(src)) return null
      return {
        kind: source.mode === 'image' ? 'image' : 'mask',
        src,
      }
    }

    if ('path' in source) {
      const paths =
        typeof source.path === 'string' ? [source.path] : source.path
      const stroke = source.stroke
      const defaultFill =
        stroke && stroke !== 'none' ? 'none' : 'currentColor'
      return {
        kind: 'paths',
        paths,
        viewBox: source.viewBox ?? '0 0 24 24',
        fill: source.fill ?? defaultFill,
        stroke,
        strokeWidth: source.strokeWidth,
        strokeLinecap: source.strokeLinecap,
        strokeLinejoin: source.strokeLinejoin,
      }
    }

    if ('svg' in source) {
      return parseSvgMarkup(source.svg, source)
    }

    return null
  }

  const trimmed = source.trim()
  if (!trimmed) return null

  if (!visited.has(trimmed) && visited.size < 8) {
    const registered =
      customIconRegistry.get(source) ?? customIconRegistry.get(trimmed)
    if (registered !== undefined) {
      const nextVisited = new Set(visited)
      nextVisited.add(trimmed)
      return resolveIcon(registered, nextVisited)
    }
  }

  const strippedHeader = trimmed
    .replace(/^\uFEFF/, '')
    .replace(/^<\?xml[\s\S]*?\?>\s*/i, '')
    .replace(/^<!DOCTYPE[\s\S]*?>\s*/i, '')
    .replace(/^(?:<!--[\s\S]*?-->\s*)+/, '')
    .trim()

  if (strippedHeader.startsWith('<svg') || strippedHeader.startsWith('<SVG')) {
    return parseSvgMarkup(trimmed)
  }

  if (trimmed.includes('#') && !/[\s<]/.test(trimmed)) {
    if (!isSafeIconUrl(trimmed)) return null
    return { kind: 'href', href: trimmed }
  }

  if (isSvgAssetUrl(trimmed)) {
    if (!isSafeIconUrl(trimmed)) return null
    return { kind: 'mask', src: trimmed }
  }

  return { kind: 'href', href: `${iconSpriteUrl}#${trimmed}` }
}
