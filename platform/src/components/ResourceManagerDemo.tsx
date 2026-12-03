import { useMemo, useRef, useState } from "react";
import { tableDemoRows } from "../data/assets/table-demo";
import * as runtime from "../runtime";
import { TableSelectionBar } from "./TableSelectionBar";

export type ManagedResource = {
  id: string;
  name: string;
  type: string;
  owner: string;
  updatedAt: string;
  status: "草稿" | "审核中" | "稳定" | "已废弃";
  version: string;
  usage: number;
  project: string;
  inheritance: string;
  dependency: string;
  deleted?: boolean;
};

const initialResources: ManagedResource[] = tableDemoRows.map((row, index) => ({
  id: row.id,
  name: row.name,
  type: row.category,
  owner: row.owner,
  updatedAt: row.updatedAt,
  status:
    row.status === "待审核"
      ? "审核中"
      : row.status === "已停用"
        ? "已废弃"
        : "稳定",
  version: "v1.5.5",
  usage: 12 + index * 7,
  project: "示例工作区",
  inheritance: "Web 平台",
  dependency: index % 2 ? "Table, Pagination" : "Input, Table",
}));

export function ResourceManagerDemo({
  projectName = "通用示例",
}: {
  projectName?: string;
}) {
  const [rows, setRows] = useState(() =>
    initialResources.map((row) => ({ ...row, project: projectName })),
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("全部");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editing, setEditing] = useState<ManagedResource | null>(null);
  const [viewing, setViewing] = useState<ManagedResource | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<ManagedResource | null>(null);
  const [feedback, setFeedback] = useState("");
  const [editorError, setEditorError] = useState("");
  const dialogTriggerRef = useRef<HTMLButtonElement | null>(null);
  const filtered = useMemo(
    () =>
      rows
        .filter(
          (row) =>
            Boolean(row.deleted) === showDeleted &&
            (filter === "全部" || row.status === filter) &&
            `${row.name}${row.type}${row.owner}`.includes(query),
        )
        .sort((a, b) =>
          sortAsc
            ? a.name.localeCompare(b.name, "zh-CN")
            : b.name.localeCompare(a.name, "zh-CN"),
        ),
    [filter, query, rows, showDeleted, sortAsc],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleRows = filtered.slice(
    (Math.min(page, pageCount) - 1) * pageSize,
    Math.min(page, pageCount) * pageSize,
  );
  const updateSelected = (status: ManagedResource["status"]) => {
    setRows((items) =>
      items.map((row) =>
        selected.includes(row.id) ? { ...row, status, updatedAt: "刚刚" } : row,
      ),
    );
    setFeedback(`已更新 ${selected.length} 项资源`);
    setSelected([]);
  };
  const save = () => {
    if (!editing?.name.trim()) {
      setEditorError("请输入资源名称");
      return;
    }
    if (
      rows.some((row) => row.id !== editing.id && row.name === editing.name)
    ) {
      setEditorError("资源名称不能重复");
      return;
    }
    setEditorError("");
    setRows((items) =>
      items.some((row) => row.id === editing.id)
        ? items.map((row) =>
            row.id === editing.id ? { ...editing, updatedAt: "刚刚" } : row,
          )
        : [{ ...editing, updatedAt: "刚刚" }, ...items],
    );
    setSelected([]);
    closeEditor();
    setFeedback("资源已保存");
  };
  const create = (trigger: HTMLButtonElement) => {
    dialogTriggerRef.current = trigger;
    setEditorError("");
    setEditing({
      id: globalThis.crypto?.randomUUID?.() ?? `resource-${Date.now()}`,
      name: "",
      type: "数据资源",
      owner: "当前用户",
      updatedAt: "刚刚",
      status: "草稿",
      version: "v1.5.5",
      usage: 0,
      project: "当前项目",
      inheritance: "Web 平台",
      dependency: "无",
    });
  };
  const closeEditor = () => {
    setEditorError("");
    setEditing(null);
    requestAnimationFrame(() => dialogTriggerRef.current?.focus());
  };
  const closeViewer = () => {
    setViewing(null);
    requestAnimationFrame(() => dialogTriggerRef.current?.focus());
  };
  const closeDeleting = () => {
    setDeletingTarget(null);
    requestAnimationFrame(() => dialogTriggerRef.current?.focus());
  };
  const confirmDelete = () => {
    if (!deletingTarget) return;
    const targetId = deletingTarget.id;
    setRows((items) =>
      items.map((item) => (item.id === targetId ? { ...item, deleted: true } : item)),
    );
    setSelected((items) => items.filter((id) => id !== targetId));
    setDeletingTarget(null);
    setFeedback("资源已移入回收站");
    requestAnimationFrame(() => dialogTriggerRef.current?.focus());
  };
  return (
    <section
      className="resource-manager-demo"
      aria-labelledby="resource-manager-title"
    >
      <header><h2 id="resource-manager-title">资源管理示例</h2><p>新增、编辑、批量操作、分页、删除与恢复均可用</p></header>
      <div className="resource-manager-toolbar">
        <runtime.DSInput label="搜索资源" value={query} placeholder="搜索名称、类型或负责人" onChange={value => { setQuery(value); setPage(1); setSelected([]) }} />
        <runtime.DSSelect label="生命周期筛选" value={filter} options={['全部','草稿','审核中','稳定','已废弃'].map(value => ({value,label:value}))} onChange={value => { setFilter(value); setPage(1); setSelected([]) }} />
        <runtime.DSButton onClick={() => setSortAsc(value => !value)}>按名称{sortAsc ? '降序' : '升序'}</runtime.DSButton>
        <runtime.DSButton aria-pressed={showDeleted} onClick={() => { setShowDeleted(value => !value); setSelected([]); setPage(1) }}>{showDeleted ? '返回资源列表' : '回收站'}</runtime.DSButton>
      </div>
      <div className="resource-manager-primary ds-table-toolbar"><runtime.DSButton variant="primary" onClick={event => create(event.currentTarget)}>新增资源</runtime.DSButton></div>
      <TableSelectionBar count={selected.length} otherPageCount={selected.filter(id=>!visibleRows.some(row=>row.id===id)).length} onClear={()=>setSelected([])} className="resource-manager-bulk">
        <runtime.DSButton size="sm" variant="tertiary" onClick={() => updateSelected("稳定")}>批量启用</runtime.DSButton>
        <runtime.DSButton size="sm" variant="tertiary" onClick={() => updateSelected("已废弃")}>批量停用</runtime.DSButton>
        {filtered.length > visibleRows.length && selected.length < filtered.length && <runtime.DSButton size="sm" variant="tertiary" onClick={() => setSelected(filtered.map(row => row.id))}>选择全部 {filtered.length} 项</runtime.DSButton>}
      </TableSelectionBar>
      <div className="resource-manager-table">
        <runtime.DSTable
          columns={[
            { key: 'name', title: '名称', width: 200 },
            { key: 'type', title: '类型', width: 110 },
            { key: 'owner', title: '负责人', width: 110 },
            { key: 'updatedAt', title: '更新时间', width: 130 },
            { key: 'status', title: '状态', width: 90, render: row => <span>{row.status}</span> },
            { key: 'actions', title: '操作', width: showDeleted ? 140 : 260, ellipsis: false, render: row => (
                  <span className="ds-table-actions" onClick={event => event.stopPropagation()}>
                    <runtime.DSButton className="table-action" variant="tertiary" size="sm" onClick={(event) => { dialogTriggerRef.current = event.currentTarget; setViewing(row) }}>查看</runtime.DSButton>
                    {showDeleted ? (
                      <runtime.DSButton
                        className="table-action"
                        variant="tertiary"
                        size="sm"
                        onClick={() => {
                          setRows((items) =>
                            items.map((item) =>
                              item.id === row.id
                                ? { ...item, deleted: false }
                                : item,
                            ),
                          );
                          setSelected(items => items.filter(id => id !== row.id));
                          setFeedback("资源已恢复");
                        }}
                      >
                        恢复
                      </runtime.DSButton>
                    ) : (
                      <>
                        <runtime.DSButton className="table-action" variant="tertiary" size="sm" onClick={(event) => { dialogTriggerRef.current = event.currentTarget; setEditing(row) }}>编辑</runtime.DSButton>
                        <runtime.DSButton className="table-action" variant="tertiary" size="sm" onClick={() => { setRows((items) => items.map((item) => item.id === row.id ? { ...item, status: row.status === "已废弃" ? "稳定" : "已废弃", updatedAt: "刚刚" } : item)); setFeedback(row.status === "已废弃" ? "资源已启用" : "资源已停用") }}>{row.status === "已废弃" ? "启用" : "停用"}</runtime.DSButton>
                        <runtime.DSButton
                          className="table-action table-action--danger"
                          variant="tertiary"
                          semantic="danger"
                          size="sm"
                          aria-label={`删除 ${row.name}`}
                          onClick={(event) => {
                            dialogTriggerRef.current = event.currentTarget;
                            setDeletingTarget(row);
                          }}
                        >
                          删除
                        </runtime.DSButton>
                      </>
                    )}
                  </span>
            ) },
          ]}
          footer={filtered.length > 0 ? <runtime.DSPagination
        total={filtered.length} page={Math.min(page, pageCount)} pageSize={pageSize} pageSizeOptions={[4, 10, 20, 50]}
        onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1) }}
      />:undefined}
          data={visibleRows} rowKey={row => row.id}
          selectable selectedRowKeys={selected} onSelectionChange={setSelected}
          emptyState={<runtime.DSEmpty title={showDeleted ? '回收站为空' : '没有匹配资源'} description="调整筛选条件或新增资源后重试。" />}
        />
      </div>

      <p role="status" aria-live="polite">
        {feedback}
      </p>
      {editing && (
        <runtime.DSDialog
          open
          onOpenChange={(open) => { if (!open) closeEditor() }}
          title={rows.some((row) => row.id === editing.id) ? "编辑资源" : "新增资源"}
          description="填写资源信息后保存。"
          footer={<><runtime.DSButton onClick={closeEditor}>取消</runtime.DSButton><runtime.DSButton variant="primary" onClick={save}>保存资源</runtime.DSButton></>}
        >
          <div className="resource-editor-form">
            <runtime.DSInput
              label="名称"
              required
              value={editing.name}
              invalid={Boolean(editorError)}
              errorMessage={editorError}
              onChange={(value) => {
                setEditorError("");
                setEditing({ ...editing, name: value });
              }}
            />
            <runtime.DSInput
              label="类型"
              value={editing.type}
              onChange={(value) => setEditing({ ...editing, type: value })}
            />
            <runtime.DSSelect
              label="生命周期"
              value={editing.status}
              onChange={(value) =>
                setEditing({
                  ...editing,
                  status: value as ManagedResource["status"],
                })
              }
              options={[
                { value: "草稿", label: "草稿" },
                { value: "审核中", label: "审核中" },
                { value: "稳定", label: "稳定" },
                { value: "已废弃", label: "已废弃" },
              ]}
            />
          </div>
        </runtime.DSDialog>
      )}
      {viewing && (
        <runtime.DSDialog
          open
          onOpenChange={(open) => { if (!open) closeViewer() }}
          title={viewing.name}
        >
          <div className="resource-viewer">
            <dl>
              <dt>版本</dt>
              <dd>{viewing.version}</dd>
              <dt>使用量</dt>
              <dd>{viewing.usage}</dd>
              <dt>所属项目</dt>
              <dd>{viewing.project}</dd>
              <dt>继承来源</dt>
              <dd>{viewing.inheritance}</dd>
              <dt>依赖关系</dt>
              <dd>{viewing.dependency}</dd>
            </dl>
          </div>
        </runtime.DSDialog>
      )}
      {deletingTarget && (
        <runtime.DSDialog
          open
          role="alertdialog"
          onOpenChange={(open) => { if (!open) closeDeleting() }}
          title="移入回收站"
          description={`确定删除“${deletingTarget.name}”吗？移入回收站后仍可恢复。`}
          footer={
            <>
              <runtime.DSButton variant="secondary" onClick={closeDeleting}>取消</runtime.DSButton>
              <runtime.DSButton variant="primary" semantic="danger" onClick={confirmDelete}>确认删除</runtime.DSButton>
            </>
          }
        >
          <p>该操作仅影响当前表格演示数据，不会修改项目或已发布版本。</p>
        </runtime.DSDialog>
      )}
    </section>
  );
}
