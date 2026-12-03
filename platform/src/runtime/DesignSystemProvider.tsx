import { useId, useMemo, type CSSProperties } from 'react'
import { DesignSystemProvider as LegacyProvider, type DesignSystemProviderProps } from './vendor/runtime.js'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { releasePreviewVariables } from '../services/project-theme'
import { scopeReleaseCss } from './scope-release-css'

/** Keep captured declarations local, while retaining the legacy Icon Profile and utility rules. */
export function DesignSystemProvider({ tokens, patternCss, children, ...props }: DesignSystemProviderProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const owner = `release-${id}`
  const vars = useMemo(() => /--[a-z0-9-]+\s*:/i.test(tokens)
    ? releasePreviewVariables(tokens) as CSSProperties : {}, [tokens])
  const scopedTokens = useMemo(() => scopeReleaseCss(tokens, `[data-release-theme-scope="${owner}"]`), [tokens, owner])
  const scopedPattern = useMemo(() => patternCss == null ? patternCss
    : scopeReleaseCss(patternCss, `[data-release-theme-scope="${owner}"]`), [patternCss, owner])
  return <div data-release-theme-scope={owner} style={{ minHeight: 'inherit' }}>
    <LegacyProvider {...props} tokens={scopedTokens} patternCss={scopedPattern}>
      <PreviewScope vars={vars} inspectionId={owner}>{children}</PreviewScope>
    </LegacyProvider>
  </div>
}
