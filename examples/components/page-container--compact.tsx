import { ProjectTheme, DSPageContainer } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"background":"var(--surface-subtle)","padding":"var(--spacing-8)"}}>{<DSPageContainer style={{"padding":12,"maxWidth":520}}>{<h4>{"紧凑容器"}</h4>}{<p>{"内容区域。周围的中性底色用于辨认容器内边距；实际宽度受当前示例区域限制。"}</p>}</DSPageContainer>}</div>
    </ProjectTheme>
  )
}
