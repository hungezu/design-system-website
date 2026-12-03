import type { ComponentStateTokenResolution } from "../design-system/component-bindings";

export const stateLabels: Record<string, string> = {
  default: "默认",
  hover: "悬停",
  focus: "聚焦",
  active: "激活",
  pressed: "按下",
  selected: "选中",
  checked: "选中",
  indeterminate: "部分选中",
  disabled: "禁用",
  loading: "加载",
  error: "错误",
  open: "展开",
  readonly: "只读",
  current: "当前",
  inherited: "沿用上层",
  override: "本层覆盖",
  today: "今天",
  unavailable: "不可选日期",
  complete: "完成",
  empty: "空状态",
  success: "成功",
  warning: "警告",
  info: "信息",
};

export const stateDescriptions: Record<string, string> = {
  default: "组件等待用户操作时的基础表现。",
  hover: "指针进入可操作区域后的反馈。",
  focus: "键盘或辅助输入聚焦时的可见焦点。",
  active: "用户正在按下或激活控件时的反馈。",
  pressed: "用户正在按下控件时的反馈。",
  selected: "组件或选项已经被选中的持续状态。",
  checked: "选择类控件已经确认选择的状态。",
  indeterminate: "部分项目被选中时的混合状态。",
  disabled: "组件不可操作时的弱化状态。",
  loading: "操作处理中且需要阻止重复提交的状态。",
  error: "输入、提交或业务结果错误时的状态。",
  open: "浮层或选项面板展开后的状态。",
  readonly: "当前值可阅读，修改操作不可用。",
  current: "当前所在的步骤或章节。",
  empty: "没有可展示数据时的状态。",
  success: "操作成功时的反馈状态。",
  warning: "需要关注但允许继续时的反馈状态。",
  info: "提供中性说明信息的状态。",
};

export const sourceLabels = {
  project: "项目覆盖",
  designer: "设计确认",
  platform: "平台基线",
  release: "冻结版本",
  compatibility: "历史兼容基线",
} as const;

export function ComponentStateInspector({
  componentName,
  states,
  activeState,
  onStateChange,
  rows,
}: {
  componentName: string;
  states: string[];
  activeState: string;
  onStateChange?: (state: string) => void;
  rows: ComponentStateTokenResolution[];
}) {
  const roleValue = (role: string) => rows.find((row) => row.slot === role)?.resolvedValue || "transparent";
  const focus = activeState === "focus" ? roleValue("焦点环") : "transparent";
  return (
    <div className="component-state-inspector">
      {onStateChange && (
        <div className="component-state-tabs" role="group" aria-label={`${componentName}状态`}>
          {states.map((state) => (
            <button key={state} type="button" aria-pressed={activeState === state} onClick={() => onStateChange(state)}>
              {stateLabels[state] ?? state}
            </button>
          ))}
        </div>
      )}
      <p className="component-state-description">{stateDescriptions[activeState] ?? "查看该状态使用的颜色与来源。"}</p>
      <div className="component-state-content">
        <div
          className="component-state-sample"
          style={{
            background: roleValue("背景"),
            color: roleValue("文字"),
            borderColor: roleValue("边框"),
            boxShadow: `0 0 0 3px ${focus}`,
          }}
        >
          <span>{componentName}</span>
          <strong>{stateLabels[activeState] ?? activeState}</strong>
        </div>
        <div className="component-state-token-table" role="table" aria-label={`${componentName}${stateLabels[activeState] ?? activeState}状态颜色变量`}>
          {rows.map((row) => (
            <div role="row" key={`${row.slot}-${row.tokenId}`}>
              <span role="cell" className="component-state-token-role">
                <i style={{ background: row.resolvedValue }} aria-hidden="true" />
                {row.slot}
              </span>
              <code role="cell">--{row.tokenId}</code>
              <code role="cell">{row.resolvedValue || "未定义"}</code>
              <span role="cell" className={`component-state-source component-state-source--${row.source}`}>
                {sourceLabels[row.source]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
