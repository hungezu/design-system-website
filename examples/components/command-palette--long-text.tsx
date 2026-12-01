import { useState } from "react"
import { ProjectTheme, DSCommandPalette } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [open,setOpen] = useState(false)
  const [selected,setSelected] = useState("")
  return (
    <ProjectTheme>
      <><button type="button" onClick={()=>setOpen(true)}>打开命令面板</button><DSCommandPalette open={open} onOpenChange={setOpen} items={[{"id":"assets","label":"查找设计资产","description":"在当前示例选择一个任务","keywords":["search","搜索"]},{"id":"review","label":"核对跨多个业务部门共同维护的设计资料与交付来源","description":"显示已选命令的真实结果"},{"id":"publish","label":"发布正式版本","disabled":true,"description":"演示中不可执行"}]} onAction={setSelected} /><output>{selected}</output></>
    </ProjectTheme>
  )
}
