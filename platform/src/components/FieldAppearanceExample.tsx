import { DSAutocomplete, DSComboBox, DSInput, DSSelect, DSTextArea } from '../runtime'

const roles = [
  { id: 'design', label: '设计' },
  { id: 'develop', label: '开发' },
  { id: 'review', label: '审核', disabled: true },
]

export function FieldAppearanceExample({ id, variant, disabled }: { id: string; variant: string; disabled: boolean }) {
  const appearance = variant === 'field-soft' ? 'soft' : variant === 'field-underline' ? 'underline' : 'outline'
  const size = variant === 'field-sm' ? 'sm' : variant === 'field-lg' ? 'lg' : 'md'
  switch (id) {
    case 'input':
      return <DSInput label="项目名称" placeholder="请输入项目名称" appearance={appearance} size={size} disabled={disabled} />
    case 'textarea':
      return <DSTextArea label="项目说明" placeholder="请输入项目说明" appearance={appearance} disabled={disabled} />
    case 'select':
      return <DSSelect label="职责" placeholder="请选择职责" appearance={appearance} size={size} disabled={disabled}
        options={roles.map(({ id: value, ...option }) => ({ value, ...option }))} />
    case 'autocomplete':
      return <DSAutocomplete label="搜索职责" options={roles} appearance={appearance} isDisabled={disabled} />
    case 'combo-box':
      return <DSComboBox label="搜索职责" options={roles} appearance={appearance} isDisabled={disabled} />
    default:
      return null
  }
}
