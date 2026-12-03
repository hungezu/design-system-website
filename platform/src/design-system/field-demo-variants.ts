import type { ComponentDemoVariant } from './component-demo-variants'

const surfaces: ComponentDemoVariant[] = [
  { id: 'field-outline', label: '轮廓' },
  { id: 'field-soft', label: '柔和底' },
  { id: 'field-underline', label: '底线' },
]
const sizes: ComponentDemoVariant[] = [
  { id: 'field-sm', label: '小号' },
  { id: 'field-md', label: '中号' },
  { id: 'field-lg', label: '大号' },
]
const sizedSurfaces = [...surfaces, ...sizes]
export const FIELD_DEMO_VARIANTS: Record<string, ComponentDemoVariant[]> = {
  input: sizedSurfaces,
  select: sizedSurfaces,
  textarea: surfaces,
  'combo-box': surfaces,
  autocomplete: surfaces,
}
