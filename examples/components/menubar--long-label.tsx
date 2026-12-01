import { useState } from "react"
import { ProjectTheme, DSMenubar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [title,setTitle] = useState("项目资料草稿")
  const [centered,setCentered] = useState(false)
  const [message,setMessage] = useState("尚未执行命令")
  const action = (id:string) => {
    if(id==="new") setTitle("未命名资料")
    if(id==="restore") {setTitle("项目资料草稿");setCentered(false)}
    if(id==="heading") setTitle("项目资料说明标题")
    if(id==="center") setCentered(true)
    if(id==="start") setCentered(false)
    setMessage(({new:"已新建本地草稿",restore:"已恢复初始草稿",heading:"已插入说明标题",center:"内容已居中",start:"内容已左对齐"} as Record<string,string>)[id]??id)
  }
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-16,16px)",minWidth:0}}><DSMenubar label="资料编辑菜单" onAction={action} menus={[{"id":"file","label":"文件","items":[{"id":"new","label":"新建草稿"},{"id":"restore","label":"恢复初始草稿"},{"id":"publish","label":"正式发布","disabled":true}]},{"id":"insert","label":"插入","items":[{"id":"heading","label":"插入一段完整中文资料说明标题并保持原始草稿内容"}]},{"id":"view","label":"视图","items":[{"id":"alignment","label":"文字对齐","children":[{"id":"start","label":"左对齐"},{"id":"center","label":"居中"}]}]}]}/><div style={{textAlign:centered?"center":"start"}}><strong>{title}</strong><p>菜单操作只修改本地演示内容。</p></div><p role="status">{message}</p></div>
    </ProjectTheme>
  )
}
