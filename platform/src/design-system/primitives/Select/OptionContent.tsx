import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

export function OptionContent({ children }: { children: ReactNode }) {
  return <>
    <span className="owned-select__option-label">{children}</span>
    <span className="owned-select__indicator" aria-hidden="true"><Check size={12} strokeWidth={2.2} /></span>
  </>
}
