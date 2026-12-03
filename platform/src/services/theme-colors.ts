/** Shared deterministic state derivation for drafts and uncaptured release fallbacks. */
export function normalizeHex(value: string) {
  const match = value.trim().match(/^#([0-9a-f]{6})$/i)
  return match ? `#${match[1].toUpperCase()}` : null
}

export function mixHex(first: string, second: string, firstWeight: number) {
  const a = normalizeHex(first)
  const b = normalizeHex(second)
  if (!a || !b) return first
  const weight = Math.max(0, Math.min(1, firstWeight))
  const channels = [1, 3, 5].map((index) => {
    const mixed = Math.round(Number.parseInt(a.slice(index, index + 2), 16) * weight + Number.parseInt(b.slice(index, index + 2), 16) * (1 - weight))
    return mixed.toString(16).padStart(2, '0')
  })
  return `#${channels.join('').toUpperCase()}`
}

export function deriveBrandPalette(brandPrimary: string): { brandSecondary: string; brandHover: string; brandActive: string } | null {
  const primary = normalizeHex(brandPrimary)
  if (!primary) return null
  return {
    brandSecondary: mixHex(primary, '#FFFFFF', 0.1),
    brandHover: mixHex(primary, '#FFFFFF', 0.82),
    brandActive: mixHex(primary, '#000000', 0.82),
  }
}

/** WCAG contrast for the supported six-digit theme colors. */
export function contrastRatio(foreground: string, background: string): number {
  const luminance = (value: string) => {
    const hex = normalizeHex(value)
    if (!hex) return NaN
    const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    return c[0] * .2126 + c[1] * .7152 + c[2] * .0722
  }
  const a = luminance(foreground), b = luminance(background)
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
}

export function readableForeground(background: string): string {
  return contrastRatio('#FFFFFF', background) >= contrastRatio('#000000', background) ? '#FFFFFF' : '#000000'
}
