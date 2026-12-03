import { Code2, Plus, Search, Trash2 } from "lucide-react";
import { useLayoutEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import * as runtime from "../runtime";
import { readDocumentAnchor } from "../services/component-document-navigation";
import { ComponentCodeBlock } from "./ComponentCodeBlock";

function ButtonExampleSection({
  id,
  title,
  description,
  code,
  children,
}: {
  id: string;
  title: string;
  description: string;
  code: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  useLayoutEffect(() => {
    const anchor = readDocumentAnchor(location.hash);
    if (anchor === id || (anchor === "states" && id === "button-states")) setExpanded(true);
  }, [id, location.hash, location.key]);
  return (
    <section id={id} className="button-example-section" tabIndex={-1}>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="button-example-frame">
        <div className="button-example-canvas">{children}</div>
        <div className="button-example-tools">
          <button
            type="button"
            aria-label={`${expanded ? "收起" : "查看"}${title}代码`}
            title={`${expanded ? "收起" : "查看"}${title}代码`}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            <Code2 size={17} aria-hidden="true" />
          </button>
        </div>
        {expanded && <ComponentCodeBlock code={code} label={`${title}代码`} contextKey={location.pathname + location.search} />}
      </div>
    </section>
  );
}

export function ButtonExamples() {
  const [feedback, setFeedback] = useState("");
  const trigger = (label: string) => setFeedback(`已触发：${label}`);

  return (
    <div className="button-example-list">
      <ButtonExampleSection
        id="button-variants"
        title="样式变体"
        description="根据操作优先级和风险选择，同一区域只保留一个主要操作。"
        code={`<DSButton variant="primary">主要按钮</DSButton>\n<DSButton variant="secondary">次要按钮</DSButton>\n<DSButton variant="tertiary">文字按钮</DSButton>\n<DSButton variant="primary" semantic="danger">危险操作</DSButton>`}
      >
        <div className="button-example-row">
          <runtime.DSButton variant="primary" onClick={() => trigger("主要按钮")}>
            主要按钮
          </runtime.DSButton>
          <runtime.DSButton variant="secondary" onClick={() => trigger("次要按钮")}>
            次要按钮
          </runtime.DSButton>
          <runtime.DSButton variant="tertiary" onClick={() => trigger("文字按钮")}>
            文字按钮
          </runtime.DSButton>
          <runtime.DSButton variant="primary" semantic="danger" onClick={() => trigger("危险操作")}>
            危险操作
          </runtime.DSButton>
        </div>
      </ButtonExampleSection>

      <ButtonExampleSection
        id="button-sizes"
        title="按钮尺寸"
        description="小尺寸用于紧凑区域，中尺寸用于常规表单，大尺寸用于强调操作。"
        code={`<DSButton size="sm">小按钮</DSButton>\n<DSButton size="md">中按钮</DSButton>\n<DSButton size="lg">大按钮</DSButton>`}
      >
        <div className="button-example-row button-example-row--sizes">
          <runtime.DSButton size="sm">小按钮</runtime.DSButton>
          <runtime.DSButton size="md">中按钮</runtime.DSButton>
          <runtime.DSButton size="lg">大按钮</runtime.DSButton>
        </div>
      </ButtonExampleSection>

      <ButtonExampleSection
        id="button-icons"
        title="图标按钮"
        description="图标用于增强识别；纯图标按钮必须提供可访问名称。"
        code={`<DSButton icon={<Plus />}>新增</DSButton>\n<DSButton variant="secondary" icon={<Search />}>搜索</DSButton>\n<DSButton icon={<Plus />} aria-label="新增" />`}
      >
        <div className="button-example-row">
          <runtime.DSButton icon={<Plus size={15} />} onClick={() => trigger("新增资源")}>
            新增资源
          </runtime.DSButton>
          <runtime.DSButton variant="secondary" icon={<Search size={15} />} onClick={() => trigger("搜索")}>
            搜索
          </runtime.DSButton>
          <runtime.DSButton icon={<Plus size={15} />} aria-label="新增" onClick={() => trigger("纯图标新增")} />
        </div>
      </ButtonExampleSection>

      <ButtonExampleSection
        id="button-states"
        title="状态与危险操作"
        description="加载时防止重复提交，禁用时明确不可操作，危险操作使用完整警示语义。"
        code={`<DSButton aria-busy="true" disabled>处理中…</DSButton>\n<DSButton disabled>不可用</DSButton>\n<DSButton variant="primary" semantic="danger" icon={<Trash2 />}>删除</DSButton>`}
      >
        <div className="button-example-row">
          <runtime.DSButton aria-busy="true" disabled>
            处理中…
          </runtime.DSButton>
          <runtime.DSButton disabled>不可用</runtime.DSButton>
          <runtime.DSButton variant="primary" semantic="danger" icon={<Trash2 size={15} />} onClick={() => trigger("删除")}>
            删除
          </runtime.DSButton>
        </div>
      </ButtonExampleSection>
      <p className="button-example-feedback" role="status" aria-live="polite">
        {feedback}
      </p>
    </div>
  );
}
