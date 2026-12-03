import { useState } from 'react'
import { DSButton, DSInheritanceField, DSRangeInput, DSStack, DSTreeSelect } from '../../runtime'

const categories = [{ id: 'documents', label: '资料', children: [
  { id: 'policy', label: '政策文件' }, { id: 'report', label: '研究报告' },
] }, { id: 'archive', label: '归档资料', disabled: true }]
export default function ThresholdForm() {
  const [ids, setIds] = useState<string[]>([])
  const [limit, setLimit] = useState<number | null>(null)
  const [range, setRange] = useState<readonly [number | null, number | null]>([0, 100])
  const [feedback, setFeedback] = useState('')
  const valid = ids.length > 0 && range[0] !== null && range[1] !== null && range[0] <= range[1]
  return <form onChange={() => setFeedback('')} onSubmit={event => {
    event.preventDefault()
    if (valid) setFeedback('规则已应用到本次预览，告警延迟 ' + (limit ?? 5) + ' 分钟。')
  }}><DSStack>
    <DSTreeSelect label="规则适用分类" multiple items={categories} value={ids} onChange={v => { setIds(v); setFeedback('') }} defaultExpandedKeys={['documents']} />
    <DSRangeInput label="处理量范围" value={range} onChange={v => { setRange(v); setFeedback('') }} min={0} />
    <DSInheritanceField label="告警延迟" unit="分钟" inheritedValue={5} inheritedFrom="项目设置" min={0} value={limit} onChange={v => { setLimit(v); setFeedback('') }} />
    <div><DSButton variant="primary" type="submit" disabled={!valid}>应用规则</DSButton></div>
    <span role="status">{feedback}</span>
  </DSStack></form>
}
