import type { CSSProperties, HTMLAttributes } from 'react'
import './AspectRatio.css'

export interface DSAspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  /** Width divided by height. Invalid, zero or negative values use 16 / 9. */
  ratio?: number
}
/** Reserves a ratio for arbitrary media or interactive previews without clipping overlays. */
export function DSAspectRatio({ ratio = 16 / 9, children, className = '', style, ...props }: DSAspectRatioProps) {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9
  return <div {...props} className={`owned-aspect-ratio ${className}`} style={{ '--owned-aspect-ratio': safeRatio, ...style } as CSSProperties}>
    <div className="owned-aspect-ratio__content">{children}</div>
  </div>
}
