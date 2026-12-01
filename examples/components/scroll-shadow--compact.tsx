import { ProjectTheme, DSScrollShadow } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSScrollShadow style={{"maxHeight":120}}>{<p>{"滚动区域示例"}</p>}{<p>{"第 1 行"}</p>}{<p>{"第 2 行"}</p>}{<p>{"第 3 行"}</p>}{<p>{"第 4 行"}</p>}{<p>{"第 5 行"}</p>}{<p>{"第 6 行"}</p>}{<p>{"第 7 行"}</p>}{<p>{"第 8 行"}</p>}{<p>{"第 9 行"}</p>}{<p>{"第 10 行"}</p>}{<p>{"第 11 行"}</p>}{<p>{"第 12 行"}</p>}{<p>{"第 13 行"}</p>}{<p>{"第 14 行"}</p>}{<p>{"第 15 行"}</p>}{<p>{"第 16 行"}</p>}{<p>{"第 17 行"}</p>}{<p>{"第 18 行"}</p>}{<p>{"第 19 行"}</p>}{<p>{"第 20 行"}</p>}</DSScrollShadow>
    </ProjectTheme>
  )
}
