import { ProjectTheme, DSAutocomplete } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAutocomplete label={"查找规范条目"} options={[{"id":"spacing","label":"间距与布局规范"},{"id":"focus","label":"键盘焦点与操作规范"},{"id":"release","label":"版本交付与取用规范"}]} defaultSelectedKey={"spacing"} isDisabled={false} isReadOnly={false} isInvalid={false}></DSAutocomplete>
    </ProjectTheme>
  )
}
