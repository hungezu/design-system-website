import { useState } from "react"
import { ProjectTheme, DSCheckbox, DSCheckboxGroup, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const options = [{"value":"search","label":"资料检索"},{"value":"review","label":"方案复核"},{"value":"export","label":"资源导出"}]
  const keys = options.map(option=>option.value)
  const [selected,setSelected] = useState(keys.slice(0,2))
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",inlineSize:"100%",minInlineSize:0}}><DSCheckbox label="全选权限" checked={selected.length===keys.length} indeterminate={selected.length>0&&selected.length<keys.length} onChange={all=>setSelected(all?[...keys]:[])} disabled={false} appearance="button-outline" size="md"/><DSCheckboxGroup label="逐项权限" options={options} value={selected} onChange={setSelected} disabled={false} appearance="button-outline" size="md" orientation="horizontal"/><div><DSButton size="sm" variant="tertiary" disabled={false} onClick={()=>setSelected([])}>清空选择</DSButton></div><output role="status">已选择 {selected.length}/{keys.length} 项</output></div>
    </ProjectTheme>
  )
}
