import { useState } from 'react'
import { DSCopyButton, DSMultiSelect, DSSplitButton, DSNotification, DSStack, DSTransfer } from '../../runtime'

const resources = [
  { id: 'policy', label: '政策数据库', category: 'data' }, { id: 'experts', label: '专家信息库', category: 'data' },
  { id: 'config', label: '专题配置', category: 'configuration' }, { id: 'archive', label: '已归档的资料', category: 'data', disabled: true },
]
export default function ResourceDistribution() {
  const [chosen, setChosen] = useState<string[]>([])
  const [submitted, setSubmitted] = useState<string[] | null>(null)
  const [categories, setCategories] = useState<string[]>([])
  const [previewOnly, setPreviewOnly] = useState(false)
  // Filtering only narrows available material; already chosen records stay visible.
  const available = resources.filter(item => !categories.length || categories.includes(item.category) || chosen.includes(item.id))
  const confirm = () => { setPreviewOnly(false); setSubmitted([...chosen]) }
  return <DSStack>
    <DSMultiSelect label="资料类型" options={[{value:'data',label:'数据资源'},{value:'configuration',label:'业务配置'}]} value={categories} onChange={setCategories} description="筛选待选资料；已选资料保留在交接清单。" />
    <DSTransfer label="分配资料" items={available} targetKeys={chosen}
      titles={['可分配资料', '交接清单']} onChange={next => { setChosen(next); setSubmitted(null) }} />
    <div><DSSplitButton label="确认交接清单" menuLabel="清单其他操作" disabled={!chosen.length} onPrimaryAction={confirm} items={[{id:'preview',label:'仅预览清单'},{id:'clear',label:'清空选择'}]} onAction={id=>{
      if(id==='preview'){setPreviewOnly(true);setSubmitted([...chosen])}
      if(id==='clear'){setChosen([]);setSubmitted(null)}
    }}/></div>
    {submitted && <DSNotification title={(previewOnly?'清单预览：':'已确认：') + submitted.length + ' 项资料'} tone={previewOnly?'info':'success'} action={<DSCopyButton label="复制交接清单" text={resources.filter(item=>submitted.includes(item.id)).map(item=>item.label).join('\n')}/>} onOpenChange={open => { if (!open) setSubmitted(null) }}>
      {resources.filter(item => submitted.includes(item.id)).map(item => item.label).join('、')}
    </DSNotification>}
  </DSStack>
}
