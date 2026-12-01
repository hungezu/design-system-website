import type { CSSProperties } from 'react'
import { contrastRatio, mixHex, normalizeHex, readableForeground } from '../../services/theme-colors'

const tones = {
  neutral: ['--bds-text-primary', '--text-primary', '--bds-text-secondary', '--text-secondary'],
  info: ['--button-brand-ghost-text-default', '--text-primary', '--bds-info', '--brand-primary'],
  success: ['--bds-success-text', '--status-success-text', '--bds-success', '--status-success'],
  warning: ['--bds-warning-text', '--status-warning-text', '--bds-warning', '--status-warning'],
  error: ['--bds-danger-text', '--status-error-text', '--bds-danger', '--status-error'],
} as const

/** Private scope roles used only when an authored text/surface pair needs help. */
export function feedbackContrastVariables(scope: CSSProperties): Record<string, string> {
  const vars = scope as Record<string, string>
  function hex(key: string, seen = new Set<string>()): string | null {
    const value = vars[key]
    if (typeof value !== 'string' || seen.has(key)) return null
    const alias = /^var\((--[\w-]+)\)$/.exec(value.trim())
    if (alias) return hex(alias[1], new Set([...seen, key]))
    return normalizeHex(value)
  }
  const color = (...names: string[]) => {
    const specified = names.find(name => vars[name])
    return specified ? hex(specified) : null
  }
  const paper = color('--bds-bg-surface','--surface-primary')
  const text = color('--text-primary','--bds-text-primary')
  if (!paper || !text) return {}
  const result: Record<string, string> = {}
  function correct(role: string, ink: string | null, bg: string) {
    // A refreshed nested theme must be able to clear a parent's earlier correction.
    if (vars[role]) result[role] = 'initial'
    if (!ink || contrastRatio(ink, bg) >= 4.5) return
    const endpoint = readableForeground(bg)
    let keep = 0, reject = 100
    while (reject - keep > 1) {
      const middle = Math.floor((keep + reject) / 2)
      if (contrastRatio(mixHex(ink, endpoint, middle / 100), bg) >= 4.55) keep = middle
      else reject = middle
    }
    result[role] = mixHex(ink, endpoint, keep / 100)
  }
  for (const [tone, [inkRole, inkBase, accentRole, accentBase]] of Object.entries(tones)) {
    const ink = color(inkRole, inkBase)
    correct('--feedback-readable-outline-'+tone, ink, paper)
    const accent = color(accentRole, accentBase)
    if (ink && accent) {
      correct('--feedback-readable-soft-'+tone, mixHex(ink, text, .82), mixHex(accent, paper, .08))
    }
  }
  correct('--feedback-readable-field-error', color('--bds-typo-form-error-color','--bds-danger-text','--status-error-text'), paper)
  return result
}
