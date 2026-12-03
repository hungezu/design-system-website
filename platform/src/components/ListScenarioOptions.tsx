import { AppSelect } from './AppSelect'
import { DSCheckbox } from '../runtime'
import { templateStateLabel, type TemplateLayout, type TemplateSelection, type TemplateState } from '../services/template-selection'

const listLabels: Partial<Record<TemplateLayout, string>> = {
  advanced: '高级筛选',
  bulk: '批量操作',
}

interface ListScenarioOptionsProps {
  layouts: readonly { value: TemplateLayout; label: string }[]
  states: readonly TemplateState[]
  selection: TemplateSelection | null
  onChange: (selection: TemplateSelection) => void
}

export function ListScenarioOptions({ layouts, states, selection, onChange }: ListScenarioOptionsProps) {
  return <>
    <div className="a3-list-options">
      <span aria-hidden="true">示例方案</span>
      <AppSelect aria-label="示例方案" value={selection?.layout ?? ''} onChange={({ target }) => {
        const layout = layouts.find(item => item.value === target.value)
        if (layout && layout.value !== selection?.layout) onChange({ layout: layout.value, state: 'ready', longContent: false })
      }}>
        {!selection && <option value="" disabled>请求方案不可用</option>}
        {layouts.map(layout => <option key={layout.value} value={layout.value}>{listLabels[layout.value] ?? layout.label}</option>)}
      </AppSelect>

    </div>
    {selection?.layout === 'basic' && <div className="a3-list-state-options" aria-label="示例起始配置">
      <AppSelect aria-label="起始状态（重新载入示例）" value={selection.state} onChange={({ target }) => {
        const state = states.find(item => item === target.value)
        if (state) onChange({ ...selection, state, longContent: false })
      }}>
        {states.map(state => <option key={state} value={state}>{templateStateLabel(state)}</option>)}
      </AppSelect>
      {selection.state === 'ready' && <DSCheckbox label="长内容样例" checked={selection.longContent} onChange={longContent => onChange({ ...selection, longContent })}/>}
    </div>}
  </>
}
