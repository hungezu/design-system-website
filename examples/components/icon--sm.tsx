import { ProjectTheme, DSIcon } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(88px,1fr))",gap:"var(--spacing-12,12px)"}}>{[["add","添加"],["edit","编辑"],["delete","删除"],["search","搜索"],["filter","筛选"],["calendar","日历"],["user","用户"],["settings","设置"],["success","成功"],["warning","警告"],["upload","上传"],["download","下载"]].map(([name,label])=><span key={name} style={{display:"inline-flex",alignItems:"center",gap:"var(--spacing-4,4px)"}}><DSIcon name={name} size="sm" label={label}/><small>{label}</small></span>)}</div>
    </ProjectTheme>
  )
}
