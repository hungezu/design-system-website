import { useId, useRef, useState } from 'react'
import { DSAffix, DSAnchor, DSBackTop, DSGuide, DSStack } from '../../runtime'

const categories = [
  ['资料', '政策文件按发布日期归档，研究报告按研究领域整理。新增资料时先选择具体分类。'],
  ['业务应用', '应用负责人维护访问入口、适用对象和更新记录。已停用的应用保留原分类。'],
  ['配置项', '配置变更由对应负责人复核。记录生效范围与版本，便于查找历史调整。'],
]
export default function CategoryHandbook() {
  const prefix = useId()
  const scroll = useRef<HTMLDivElement>(null)
  const items = categories.map(([label], n) => ({ id: prefix + '-' + n, label }))
  const [current, setCurrent] = useState(items[0].id)
  return <DSStack gap="var(--spacing-8)">
    <DSAnchor label="分类手册目录" items={items} currentId={current} onNavigate={setCurrent} />
    <div ref={scroll} tabIndex={0} role="region" aria-label="分类手册正文"
      style={{ maxHeight: '14rem', overflow: 'auto', padding: 'var(--spacing-12)', border: '1px solid var(--border-default)', scrollPaddingBlockStart: '3rem' }}>
      <DSAffix><strong style={{display:'block', background:'var(--surface-primary)', paddingBlock:'var(--spacing-4)'}}>资源分类手册</strong></DSAffix>
      {items.map((item, i) => <section key={item.id} id={item.id} style={{paddingBlock:'var(--spacing-12)'}}><h4>{item.label}</h4><p>{categories[i][1]}</p></section>)}
    </div>
    <div><DSBackTop containerRef={scroll} threshold={40} /></div>
    <div><DSGuide label="导览分类" steps={items.map((item,i)=>({ id:item.id, targetId:item.id, title:item.label, content:categories[i][1] }))} /></div>
  </DSStack>
}
