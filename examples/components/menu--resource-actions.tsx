import { useState } from "react"
import { ProjectTheme, DSMenu, DSIcon } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("")
  return (
    <ProjectTheme>
      <><DSMenu label="资料操作" items={[{id:"open",label:"查看资料",icon:<DSIcon name="folder" decorative size="sm"/>,shortcut:"Enter",group:"资料"},{id:"copy",label:"复制资料链接",shortcut:"Ctrl+C",group:"资料"},{id:"export",label:"导出",group:"交付",children:[{id:"md",label:"Markdown资料"},{id:"json",label:"JSON资料"}]},{id:"locked",label:"正式发布",disabled:true,group:"交付"},{id:"remove",label:"移出当前清单",tone:"danger",group:"清单"}]} onAction={id=>setMessage(({open:"已展开资料摘要",copy:"已选择复制资料链接操作（快捷键由宿主绑定）",md:"已选择Markdown交付",json:"已选择JSON交付",remove:"已从本地演示清单移出资料"} as Record<string,string>)[id]??id)}/>{message&&<p role="status">{message}</p>}</>
    </ProjectTheme>
  )
}
