import { useId, type ReactNode, type CSSProperties } from 'react'
import './SemanticTools.css'

export interface DSFieldsetProps {
  legend: ReactNode
  description?: ReactNode
  children: ReactNode
  disabled?: boolean
  className?: string
  style?: CSSProperties
}
/** Semantic grouping without introducing a second form or a decorative card. */
export function DSFieldset({legend, description, children, disabled, className='', style}: DSFieldsetProps) {
  const id=useId()
  return <fieldset className={`owned-fieldset ${className}`} disabled={disabled} aria-describedby={description ? id : undefined} style={style}>
    <legend>{legend}</legend>
    {description && <p id={id} className="owned-fieldset__description">{description}</p>}
    <div className="owned-fieldset__fields">{children}</div>
  </fieldset>
}

export interface DSVisuallyHiddenProps { children: ReactNode }
/** Keep supplementary text in the accessibility tree without reserving visual layout. */
export function DSVisuallyHidden({children}: DSVisuallyHiddenProps) {
  return <span className="owned-visually-hidden">{children}</span>
}
