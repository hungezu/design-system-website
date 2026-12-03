import { ThemeNumberInput, ThemeSizingEditor } from '../components/ThemeSizingEditor';
import { changeSizing, type SizingId, type ThemeSizing } from '../services/theme-sizing';
import { captureModePalette, changedThemeFields, densitySettings, effectivePreset, themeEditorError, themeEditorFieldErrors, themeFieldLabels, formatThemeValue, themePresets as presets, type ModePalette } from '../services/theme-editor-model';
import { useUnsavedChanges } from '../examples/useUnsavedChanges';
import { CHART_COMPONENT_IDS } from '../data/chart-components';
import { ApiError } from '../services/workspace-api';
import { resolveProjectTheme } from '../services/theme-resolver';
import { useFrozenTheme } from '../services/use-frozen-theme';
import { brandWhiteContrastRatio } from '../services/project-theme';
import { Clipboard, RotateCcw, Save } from "lucide-react";
import { createContext, useContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useProject } from "../app/project-context";
import { PageHeader } from "../components/PageHeader";
import { SegmentedControl } from "../components/NavigationControls";
import { ThemePreview } from "../components/ThemePreview";
import { ProjectLayoutEditor, type ProjectLayoutPreviewState } from './ProjectLayoutEditor';
import { captureProjectShell } from '../services/project-application-shell';
import {useProjectShell} from '../services/use-project-shell';
import { AppSelect } from "../components/AppSelect";
import { DSButton, DSCheckbox, DSDialog } from "../runtime";
import './ThemeEditor.a4.css';
import {
  baselineThemeSettings,
  deriveBrandPalette,
  loadProjectTheme,
  projectThemeStorageKey,
  projectPreviewVariables,
  PROJECT_THEME_MODE_VALUES,
  PROJECT_THEME_SHADOWS,
  type ProjectThemeSettings,
} from "../services/project-theme";
import { isDraftVersion } from "../services/release-catalog";
import { taskProjectDestination } from '../services/task-start';

const colorFields:Record<string,keyof ProjectThemeSettings> = {'品牌主色':'brandPrimary','品牌辅助色':'brandSecondary','悬停颜色':'brandHover','按下颜色':'brandActive','主要文字':'textPrimary','次要文字':'textSecondary','页面背景':'surfaceCanvas','内容背景':'surfacePrimary','边框颜色':'borderDefault','成功状态':'statusSuccess','警告状态':'statusWarning','错误状态':'statusError','主按钮背景':'buttonPrimaryBackground','主按钮文字与图标':'buttonPrimaryText'};
const ColorContext = createContext<{errors:Record<string,string>;colors:Record<string,string>}>({errors:{},colors:{}});
const sizeTabLabel = '尺寸';

function ColorField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const {errors,colors}=useContext(ColorContext);
  const field=colorFields[label],id=`theme-field-${field}`,error=errors[field];
  const validColor=colors[field]??baselineThemeSettings.brandPrimary;
  return (
    <label className="theme-color-field">
      <span>{label}</span>
      <span className="theme-color-controls">
        <input
          type="color"
          aria-label={`${label}取色器`}
          value={validColor}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          aria-label={`${label}色值`}
          id={id}
          data-theme-field={field}
          aria-invalid={Boolean(error)}
          aria-describedby={error?`${id}-error`:undefined}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
      {error&&<span className="theme-field-error" id={`${id}-error`}>{error}</span>}
    </label>
  );
}

function PaletteGroup({ title, items }: { title: string; items: Array<{ label: string; value: string }> }) {
  return <section className="theme-palette-group">
    <h3>{title}</h3>
    <div>{items.map((item) => <div className="theme-palette-token" key={item.label}>
      <span className="theme-palette-swatch" style={{ background: item.value }} aria-hidden="true" />
      <span><strong>{item.label}</strong><code>{item.value.toUpperCase()}</code></span>
    </div>)}</div>
  </section>
}

export function ThemeEditor() {
  const projectShellPreview=useProjectShell();
  const [params] = useSearchParams();
  const location = useLocation();
  const [configurationGroup,setConfigurationGroup]=useState<'theme'|'shell'>(location.hash==='#project-shell'?'shell':'theme');
  useEffect(()=>{if(location.hash==='#project-shell')setConfigurationGroup('shell')},[location.hash]);
  const [layoutPreviewEntry,setLayoutPreview]=useState<{key:string;state:ProjectLayoutPreviewState}>({key:'',state:{draft:null,dirty:false,invalid:false}});
  const layoutPreview=layoutPreviewEntry.key===projectShellPreview.key?layoutPreviewEntry.state:{draft:null,dirty:false,invalid:false};
  const lastValidLayout=useRef<{key:string;draft:ProjectLayoutPreviewState['draft']}>({key:'',draft:null});
  const receiveLayoutPreview=useCallback((state:ProjectLayoutPreviewState)=>{
    if(lastValidLayout.current.key!==projectShellPreview.key)lastValidLayout.current={key:projectShellPreview.key,draft:null};
    if(state.draft)lastValidLayout.current.draft=state.draft;
    else if(!state.invalid)lastValidLayout.current.draft=null;
    setLayoutPreview({key:projectShellPreview.key,state});
  },[projectShellPreview.key]);
  const localLayout=lastValidLayout.current.key===projectShellPreview.key?lastValidLayout.current.draft:null;
  const {
    project,
    projectTheme,
    saveProjectTheme,
    reloadProjectTheme,
    release,
  } = useProject();
  const [draft, setDraft] = useState(projectTheme);
  const [savedSnapshot, setSavedSnapshot] = useState(projectTheme);
  const initialPreview: "components" | "page" = params.get("preview") === "page" ? "page" : "components";
  const initialConfig = params.get("config");
  const [preview, setPreviewState] = useState<"components" | "page">(initialPreview);
  const [configSection, setConfigSectionState] = useState<"basic" | "color" | "type" | "shape">(
    initialConfig === "color" || initialConfig === "type" || initialConfig === "shape" ? initialConfig : "basic",
  );
  const [feedback, setFeedback] = useState("");
  const [previewSaved, setPreviewSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [rawInputs,setRawInputs]=useState<Record<string,string>>({});
  const [confirmation,setConfirmation]=useState<'restore'|'reload'|ProjectThemeSettings['mode']|null>(null);
  const [manualCopy,setManualCopy]=useState(false);
  const [fieldFocus,setFieldFocus]=useState<string|null>(null);
  const [focusIntent,setFocusIntent]=useState<'heading'|'save'|'reload'|'next'|null>(null);
  const pageRef=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const root=pageRef.current,panel=root?.querySelector<HTMLElement>('.theme-live-panel');
    if(!root||!panel)return;
    const measure=()=>{
      const available=window.innerHeight-panel.getBoundingClientRect().top-24;
      if(preview==='page')panel.style.setProperty('--workspace-full-preview-height',`${Math.max(320,available)}px`);
      else root.style.setProperty('--workspace-config-height',`${Math.max(420,available)}px`);
    };
    measure();window.addEventListener('resize',measure);
    const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
    for(const target of [document.querySelector('.global-header'),document.querySelector('.project-task-navigation'),root.querySelector('.page-header')])if(target)observer?.observe(target);
    return()=>{window.removeEventListener('resize',measure);observer?.disconnect();root.style.removeProperty('--workspace-config-height');panel.style.removeProperty('--workspace-full-preview-height')};
  },[preview]);
  const saveBar=useRef<HTMLDivElement>(null);
  const manualCode=useRef<HTMLTextAreaElement>(null);
  const attempt=useRef(0),copyAttempt=useRef(0);
  const savingLock = useRef(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const palettes = useRef<Partial<Record<ProjectThemeSettings['mode'],ModePalette>>>({[projectTheme.mode]:captureModePalette(projectTheme)});
  const [validPreview, setValidPreview] = useState(projectTheme);
  const requestedVersion = params.get("version");
  const scope=useMemo(()=>({projectId:project.id,version:requestedVersion}),[project.id,requestedVersion]);
  const currentScope=useRef(scope);currentScope.current=scope;
  const previousScope=useRef(scope);
  const observedTheme=useRef(projectTheme);
  const urlPreview: "components" | "page" = params.get("preview") === "page" ? "page" : "components";
  const requestedConfig = params.get("config");
  const urlConfig: "basic" | "color" | "type" | "shape" = requestedConfig === "color" || requestedConfig === "type" || requestedConfig === "shape" ? requestedConfig : "basic";
  const isHistorical = Boolean(requestedVersion && !isDraftVersion(requestedVersion));
  const changedFields = changedThemeFields(draft, savedSnapshot);
  const dirty = changedFields.length > 0;
  const validationError = themeEditorError(draft);
  const fieldErrors=themeEditorFieldErrors(draft);
  const selectedPreset = effectivePreset(draft);
  useUnsavedChanges(dirty && !isHistorical);
  useEffect(() => { if (!validationError) setValidPreview(draft); }, [draft, validationError]);

  useEffect(() => {
    const changedScope=previousScope.current!==scope;
    const sourceChanged=observedTheme.current!==projectTheme;observedTheme.current=projectTheme;
    if(!changedScope&&(!sourceChanged||dirty||saving))return;
    previousScope.current=scope;
    if(changedScope){attempt.current++;copyAttempt.current++;savingLock.current=false;setSaving(false);setFeedback('');setConflict(false);setConfirmation(null);setFocusIntent(null);setFieldFocus(null);setManualCopy(false);}
    setDraft(projectTheme);setSavedSnapshot(projectTheme);setValidPreview(projectTheme);setRawInputs({});setPreviewSaved(false);
    palettes.current = {[projectTheme.mode]:captureModePalette(projectTheme)};
  }, [scope, projectTheme, dirty, saving, savedSnapshot]);

  useEffect(()=>{
    if(!fieldFocus)return;
    const input=pageRef.current?.querySelector<HTMLElement>(`[data-theme-field="${fieldFocus}"]`);
    if(input){for(let parent=input.parentElement;parent;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;input.focus();input.scrollIntoView?.({block:'center'});setFieldFocus(null);}
  },[fieldFocus,configSection]);
  useEffect(()=>{
    if(!focusIntent||saving)return;
    const target=focusIntent==='heading'?pageRef.current?.querySelector<HTMLElement>('h1'):focusIntent==='save'||focusIntent==='next'?saveBar.current:pageRef.current?.querySelector<HTMLButtonElement>('#theme-reload-server');
    if(target){if(focusIntent==='heading')target.tabIndex=-1;target.focus();setFocusIntent(null);}
  },[focusIntent,saving]);

  useEffect(() => {
    setPreviewState(urlPreview);
    setConfigSectionState(urlConfig);
  }, [urlConfig, urlPreview]);

  const frozen = useFrozenTheme(isHistorical);

  const patch = (next: Partial<ProjectThemeSettings>) => {
    if (!isHistorical && !savingLock.current) {
      setDraft((current) => ({ ...current, ...next }));
      setFeedback(""); setPreviewSaved(false);
    }
  };
  const updateBrandPrimary = (value: string) => {
    const derived = deriveBrandPalette(value);
    patch({ brandPrimary: value, ...(derived ?? {}) });
  };
  const setPreview = (value: "components" | "page") => {
    setPreviewState(value);
  };
  const setConfigSection = (value: "basic" | "color" | "type" | "shape") => {
    setConfigSectionState(value);
  };
  const save = async () => {
    if (savingLock.current || isHistorical || !dirty || validationError || conflict) return;
    const submitted = {...draft},ticket=scope,sequence=++attempt.current;
    const current=()=>alive.current&&currentScope.current===ticket&&sequence===attempt.current;
    savingLock.current = true; setSaving(true);
    saveBar.current?.focus();
    try {
      await saveProjectTheme(submitted);
      if (current()) { setSavedSnapshot(submitted);setRawInputs({}); setPreviewSaved(false); setFeedback('主题已保存。项目成员可以读取；前端交付需另行发布版本。');setFocusIntent('next'); }
    } catch (error) {
      if (current()) { const isConflict=error instanceof ApiError && error.status === 409;setConflict(isConflict); setFeedback(error instanceof Error ? `${error.message} 编辑内容已保留。` : '保存失败，编辑内容已保留，请重试。');setFocusIntent(isConflict?'reload':'save'); }
    } finally { if(current()){savingLock.current=false;setSaving(false);} }
  };
  const restore = () => {
    setDraft(savedSnapshot); setValidPreview(savedSnapshot); setPreviewSaved(false);setRawInputs({});setFocusIntent('heading');
    palettes.current = {[savedSnapshot.mode]:captureModePalette(savedSnapshot)};
    setFeedback('已撤销本次修改，恢复本次编辑会话中最近保存的主题。');
  };
  const reloadServer = async () => {
    if (savingLock.current||!reloadProjectTheme||isHistorical) return;
    const ticket=scope,sequence=++attempt.current;
    const current=()=>alive.current&&currentScope.current===ticket&&sequence===attempt.current;
    savingLock.current = true; setSaving(true);
    saveBar.current?.focus();
    try {
      const saved = await reloadProjectTheme();
      if (current()) { setDraft(saved); setSavedSnapshot(saved); setValidPreview(saved);setRawInputs({}); setPreviewSaved(false); setConflict(false); palettes.current = {[saved.mode]:captureModePalette(saved)}; setFeedback('已读取服务器最新主题，可以继续编辑。');setFocusIntent('heading'); }
    } catch (error) { if (current()){setFeedback(error instanceof Error ? `${error.message} 编辑内容已保留。` : '读取失败，编辑内容已保留。');setFocusIntent('reload');} }
    finally { if(current()){savingLock.current=false;setSaving(false);} }
  };
  const changeMode = (mode: ProjectThemeSettings['mode']) => {
    if (validationError) return;
    palettes.current[draft.mode] = captureModePalette(draft);
    patch({mode,...(palettes.current[mode] ?? captureModePalette({...draft,...PROJECT_THEME_MODE_VALUES[mode]}))});
  };
  const requestMode=(mode:ProjectThemeSettings['mode'])=>{if(mode===draft.mode)return;if(dirty)setConfirmation(mode);else changeMode(mode);};
  const changeNumber=(key:'bodySize'|'titleSize',raw:string)=>{if(savingLock.current||isHistorical)return;setRawInputs(current=>({...current,[key]:raw}));patch({[key]:raw.trim()===''?NaN:Number(raw)});};
  const changeSizingModel=(sizing:ThemeSizing)=>{setRawInputs(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith('sizing.')||Object.hasOwn(sizing.overrides,key.slice(7)))));patch({sizing});};
  const changeSizingInput=(id:SizingId,raw:string)=>{setRawInputs(current=>({...current,[`sizing.${id}`]:raw}));patch({sizing:changeSizing(draft,id,raw.trim()===''?NaN:Number(raw))});};
  const revealError=(field:string)=>{setConfigSectionState(field.startsWith('sizing.')?'shape':field==='bodySize'||field==='titleSize'?'type':field==='brandPrimary'?'basic':'color');setFieldFocus(field);};
  const currentCss=isHistorical?frozen.css??'':`:root {\n${Object.entries(projectPreviewVariables(validationError?validPreview:draft,resolveProjectTheme(project))).filter(([key])=>key.startsWith('--')).map(([key,value])=>`  ${key}: ${value};`).join('\n')}\n}`;
  const copyCss = async () => {
    if ((!isHistorical && validationError) || (isHistorical && frozen.css === undefined)) return;
    const ticket=scope,sequence=++copyAttempt.current;
    const current=()=>alive.current&&currentScope.current===ticket&&sequence===copyAttempt.current;
    try {
      await navigator.clipboard.writeText(currentCss);
      if(current()){setManualCopy(false);setFeedback("主题 CSS 已复制。");}
    } catch {
      if(current()){setManualCopy(true);setFeedback("剪贴板不可用，可在开发详情中选择完整 CSS 后手动复制。");}
    }
  };
  const previewStyle = useMemo(
    () =>
      isHistorical
        ? frozen.style ?? {}
        : projectPreviewVariables(previewSaved ? savedSnapshot : validPreview, resolveProjectTheme(project)),
    [validPreview, previewSaved, savedSnapshot, isHistorical, frozen.style, project],
  );
  const draftVariables = useMemo(
    () => projectPreviewVariables(draft, resolveProjectTheme(project)),
    [draft, project],
  );
  const buttonOverrideEnabled = draft.buttonPrimaryBackground !== undefined || draft.buttonPrimaryText !== undefined;
  const pickerVariables=projectPreviewVariables(validPreview,resolveProjectTheme(project));
  const pickerColors=Object.fromEntries(Object.values(colorFields).map(key=>[key,key==='buttonPrimaryBackground'?pickerVariables['--button-brand-filled-bg-default']:key==='buttonPrimaryText'?pickerVariables['--button-brand-filled-text-default']:String(validPreview[key])]));
  const previewSource=isHistorical?'冻结原值':(previewSaved||!dirty)?'已保存主题':validationError?'上次有效配置':'当前编辑';
  const toggleButtonOverride = (enabled: boolean) => {
    if (!enabled) {
      patch({ buttonPrimaryBackground: undefined, buttonPrimaryText: undefined });
      return;
    }
    patch({
      buttonPrimaryBackground: draftVariables['--button-brand-filled-bg-default'],
      buttonPrimaryText: draftVariables['--button-brand-filled-text-default'],
    });
  };

  return (
    <div
      ref={pageRef}
      className="page project-theme-page"
      data-theme-unsaved={(!isHistorical && dirty) || undefined}
    >
      <PageHeader
        title="主题配置"
        description="分别配置主题与项目外框，核对效果后保存。"
        actions={<Link className="secondary-action" to={taskProjectDestination(project.id,'releases',requestedVersion??'draft',params.get('q'))} state={location.state}>版本与交付</Link>}
      />
      {isHistorical && (
        <div className="readonly-notice" role="status">
          当前正在查看冻结版本 v{release?.version}
          ，主题为只读。切换到“当前草稿”后才能编辑。
        </div>
      )}
      <div className="theme-editor-layout" data-preview={preview}>
        <section className="theme-live-panel">
          <div className="theme-preview-header">
            <div>
              <h2>{preview==='page'?'完整页面预览':'组件预览'}</h2>
              <p className="theme-preview-source" role="status" aria-live="polite" data-theme-source={previewSource}>主题：{previewSource} · 外框：{isHistorical?'冻结配置':layoutPreview.invalid?'上次有效配置（存在无效输入）':layoutPreview.dirty?'当前编辑，尚未保存':'已保存配置'}</p>
            </div>
            <DSButton variant="secondary" onClick={()=>setPreview(preview==='page'?'components':'page')}>{preview==='page'?'返回配置':'完整页面'}</DSButton>
          </div>
          {!isHistorical && dirty && <DSButton size="sm" variant="secondary" aria-pressed={previewSaved} onClick={() => setPreviewSaved(value => !value)}>{previewSaved ? '返回当前编辑效果' : '对比已保存主题'}</DSButton>}
          {!isHistorical && previewSaved && <p role="status">正在预览已保存主题；本次编辑内容仍然保留。</p>}
          {!isHistorical && <p className="theme-contrast-summary">品牌原色与白字对比度 {brandWhiteContrastRatio((previewSaved ? savedSnapshot : validPreview).brandPrimary).toFixed(2)}:1。主要按钮使用白字；低于 4.5:1 时，仅加深按钮底色，保留品牌原色。正文与按钮字号、字体同步。</p>}
          {preview==='page'&&(projectShellPreview.loading||projectShellPreview.error)?<p role={projectShellPreview.error?'alert':'status'}>{projectShellPreview.error?`项目外框读取失败：${projectShellPreview.error}`:'正在读取项目外框…'}</p>:isHistorical && !frozen.style ? <p role={frozen.error ? 'alert' : 'status'}>{frozen.error ? `冻结主题读取失败：${frozen.error}` : '正在读取冻结主题…'}</p> : <ThemePreview
            projectShell={!isHistorical && localLayout ? captureProjectShell(project.id,'draft',localLayout,undefined,undefined,projectShellPreview.config?.navigation??null) : projectShellPreview.config}
            projectLayout={!isHistorical && localLayout ? localLayout : projectShellPreview.layout}
            includeCharts={!isHistorical && project.componentIds.some(id=>CHART_COMPONENT_IDS.includes(id))}
            chartIds={project.componentIds.filter(id=>CHART_COMPONENT_IDS.includes(id))}
            style={previewStyle}
            title={project.shortName}
            variant={preview}
          />}
        </section>
        <aside className="workspace-configuration" hidden={preview==='page'} aria-label="项目配置">
          <SegmentedControl label="配置分组" value={configurationGroup} onChange={setConfigurationGroup} options={[{value:'theme',label:'主题'},{value:'shell',label:'项目外框'}]} />
          <div className="workspace-configuration-group" hidden={configurationGroup!=='theme'}>
        <section className="theme-config-panel">
          <div className="theme-config-scroll">
          <p role="status" aria-live="polite">
            {feedback}
          </p>

          <header className="theme-config-header">
            <h2>主题配置</h2>
          </header>
          {isHistorical ? <div className="theme-config-content"><p>冻结包原值；缺失项使用历史兼容基线，不读取当前草稿。</p>{frozen.theme && <dl>{['brand-primary','button-brand-filled-bg-default','field-placeholder','text-primary','surface-primary','radius-control','radius-table','font-button'].map(id => <div key={id}><dt>{id}</dt><dd>{frozen.theme!.values[id]} · {frozen.theme!.sources[id] === 'release' ? '冻结版本' : '历史兼容基线'}</dd></div>)}</dl>}</div> : <><SegmentedControl
            label="配置分类"
            value={configSection}
            onChange={setConfigSection}
            options={[
              { value: "basic", label: "基础" },
              { value: "color", label: "色彩" },
              { value: "type", label: "字体" },
              { value: "shape", label: sizeTabLabel },
            ]}
          />
          <ColorContext.Provider value={{errors:fieldErrors,colors:pickerColors}}><fieldset className="theme-config-content theme-config-fields" disabled={saving}>
            {configSection === "basic" && <div className="theme-section">
              <ColorField
                label="品牌主色"
                value={draft.brandPrimary}
                disabled={isHistorical}
                onChange={updateBrandPrimary}
              />
              <p className="theme-setting-help">修改主色会重新生成辅助、悬停和按下色；高级覆盖也会同步替换。</p>
              <fieldset disabled={isHistorical}>
                <legend>风格预设</legend>
                <div className="theme-presets">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      aria-pressed={selectedPreset?.id === preset.id}
                      onClick={() => patch({ ...preset.patch, preset: preset.id })}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <p className="theme-source-label">{selectedPreset ? `当前预设：${selectedPreset.label} · ${selectedPreset.description}` : '已自定义外观。选择预设会更新尺寸与外观，分层尺寸中的手动覆盖仍会保留。'}</p>
              <label>
                信息密度
                <AppSelect
                  aria-label="信息密度"
                  value={draft.density}
                  disabled={isHistorical}
                  onChange={(event) => patch(densitySettings[event.target.value as ProjectThemeSettings["density"]])}
                >
                  <option value="compact">紧凑</option>
                  <option value="comfortable">舒适</option>
                  <option value="spacious">宽松</option>
                </AppSelect>
              </label>
              <p className="theme-setting-help">密度更新跟随项；已覆盖的尺寸保持不变，可在“{sizeTabLabel}”恢复跟随。</p>
              <label>
                主题模式
                <AppSelect
                  aria-label="主题模式"
                  value={draft.mode}
                  disabled={isHistorical || Boolean(validationError)}
                  onChange={(event) => {
                    const mode = event.target.value as ProjectThemeSettings["mode"];
                    requestMode(mode);
                  }}
                >
                  <option value="light">浅色</option>
                  <option value="dark">深色</option>
                </AppSelect>
              </label>
              <p className="theme-setting-help">本次编辑中切换深浅色，会分别保留各自的自定义中性色。</p>
            </div>}
            {configSection === "color" && <div className="theme-palette">
              <ColorField label="品牌主色" value={draft.brandPrimary} onChange={updateBrandPrimary} />
              <p className="theme-palette-note">修改品牌主色后，弱调、悬停和按下色会自动生成。中性色和状态色使用稳定语义基线。</p>
              <PaletteGroup title="品牌色阶" items={[
                { label: '主色', value: draft.brandPrimary },
                { label: '弱调', value: draft.brandSecondary },
                { label: '悬停', value: draft.brandHover },
                { label: '按下', value: draft.brandActive },
              ]} />
              <PaletteGroup title="中性表面" items={[
                { label: '主文字', value: draft.textPrimary },
                { label: '次文字', value: draft.textSecondary },
                { label: '页面', value: draft.surfaceCanvas },
                { label: '内容', value: draft.surfacePrimary },
                { label: '边框', value: draft.borderDefault },
              ]} />
              <PaletteGroup title="状态色" items={[
                { label: '成功', value: draft.statusSuccess },
                { label: '警告', value: draft.statusWarning },
                { label: '错误', value: draft.statusError },
              ]} />
              <details className="theme-color-overrides">
                <summary>高级色值覆盖</summary>
                <div className="theme-color-grid">
                  <ColorField label="品牌辅助色" value={draft.brandSecondary} disabled={isHistorical} onChange={(value) => patch({ brandSecondary: value })} />
                  <ColorField label="悬停颜色" value={draft.brandHover} disabled={isHistorical} onChange={(value) => patch({ brandHover: value })} />
                  <ColorField label="按下颜色" value={draft.brandActive} disabled={isHistorical} onChange={(value) => patch({ brandActive: value })} />
                  <ColorField label="主要文字" value={draft.textPrimary} disabled={isHistorical} onChange={(value) => patch({ textPrimary: value })} />
                  <ColorField label="次要文字" value={draft.textSecondary} disabled={isHistorical} onChange={(value) => patch({ textSecondary: value })} />
                  <ColorField label="页面背景" value={draft.surfaceCanvas} disabled={isHistorical} onChange={(value) => patch({ surfaceCanvas: value })} />
                  <ColorField label="内容背景" value={draft.surfacePrimary} disabled={isHistorical} onChange={(value) => patch({ surfacePrimary: value })} />
                  <ColorField label="边框颜色" value={draft.borderDefault} disabled={isHistorical} onChange={(value) => patch({ borderDefault: value })} />
                  <ColorField label="成功状态" value={draft.statusSuccess} disabled={isHistorical} onChange={(value) => patch({ statusSuccess: value })} />
                  <ColorField label="警告状态" value={draft.statusWarning} disabled={isHistorical} onChange={(value) => patch({ statusWarning: value })} />
                  <ColorField label="错误状态" value={draft.statusError} disabled={isHistorical} onChange={(value) => patch({ statusError: value })} />
                </div>
                <section className="theme-button-override" aria-label="主按钮颜色覆盖">
                  <DSCheckbox label="单独设置主按钮颜色" checked={buttonOverrideEnabled} disabled={isHistorical} onChange={toggleButtonOverride} />
                  <p className="theme-setting-help">关闭时跟随品牌色和对比度规则；开启后背景、文字与图标会作为项目草稿独立保存。</p>
                  {buttonOverrideEnabled && <div className="theme-color-grid">
                    <ColorField label="主按钮背景" value={draft.buttonPrimaryBackground ?? draftVariables['--button-brand-filled-bg-default']} disabled={isHistorical} onChange={(value) => patch({ buttonPrimaryBackground: value })} />
                    <ColorField label="主按钮文字与图标" value={draft.buttonPrimaryText ?? draftVariables['--button-brand-filled-text-default']} disabled={isHistorical} onChange={(value) => patch({ buttonPrimaryText: value })} />
                  </div>}
                </section>
              </details>
            </div>}
            {configSection === "type" && <div className="theme-section">
              <label>
                字体
                <AppSelect
                  aria-label="字体"
                  value={draft.fontFamily}
                  disabled={isHistorical}
                  onChange={(event) =>
                    patch({ fontFamily: event.target.value })
                  }
                >
                  <option value={'"PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif'}>系统字体（项目规范）</option>
                  <option value={'"Noto Sans SC Variable", sans-serif'}>
                    Noto Sans SC
                  </option>
                  <option value={'"PingFang SC", sans-serif'}>
                    PingFang SC
                  </option>
                </AppSelect>
              </label>
              <ThemeNumberInput field="bodySize" label="正文字号" value={draft.bodySize} raw={rawInputs.bodySize} min={12} max={18} error={fieldErrors.bodySize} onChange={raw=>changeNumber('bodySize',raw)}/>
              <ThemeNumberInput field="titleSize" label="标题字号" value={draft.titleSize} raw={rawInputs.titleSize} min={18} max={32} error={fieldErrors.titleSize} onChange={raw=>changeNumber('titleSize',raw)}/>
            </div>}
            {configSection === "shape" && <div className="theme-section">
              <ThemeSizingEditor baseValues={draftVariables} theme={draft} disabled={saving} errors={fieldErrors} rawValues={rawInputs} onRawChange={changeSizingInput} onChange={changeSizingModel} />

              <label>
                圆角
                <input
                  type="range"
                  min="0"
                  max="16"
                  disabled={isHistorical}
                  value={draft.radius}
                  onChange={(event) =>
                    patch({ radius: Number(event.target.value) })
                  }
                />
                <output>{draft.radius}px</output>
              </label>
              <label>
                表格圆角
                <input type="range" min="0" max="24" disabled={isHistorical} value={draft.tableRadius ?? 6}
                  onChange={event => patch({ tableRadius: Number(event.target.value) })} />
                <output>{draft.tableRadius ?? 6}px</output>
              </label>
              <p className="theme-setting-help">仅调整表格；内容区圆角自动比外层小 2px，最小为 0px。</p>
              {!draft.sizing && <>
              <label>
                间距
                <input
                  type="range"
                  min="8"
                  max="24"
                  disabled={isHistorical}
                  value={draft.spacing}
                  onChange={(event) =>
                    patch({ spacing: Number(event.target.value) })
                  }
                />
                <output>{draft.spacing}px</output>
              </label>
              <label>
                控件高度
                <input
                  type="range"
                  min="28"
                  max="44"
                  disabled={isHistorical}
                  value={draft.controlHeight}
                  onChange={(event) =>
                    patch({ controlHeight: Number(event.target.value) })
                  }
                />
                <output>{draft.controlHeight}px</output>
              </label>
              </>}
              <label>
                阴影
                <AppSelect
                  aria-label="阴影"
                  value={draft.shadow}
                  disabled={isHistorical}
                  onChange={(event) => patch({ shadow: event.target.value })}
                >
                  <option value="none">无阴影</option>
                  <option value={PROJECT_THEME_SHADOWS.subtle}>轻微</option>
                  <option value={PROJECT_THEME_SHADOWS.overlay}>
                    明显
                  </option>
                </AppSelect>
              </label>
            </div>}
          </fieldset></ColorContext.Provider>
          </>}
          {!isHistorical && <div className="theme-edit-summary">{dirty && <details><summary>核对修改内容（{changedFields.length} 项）</summary><ul>{changedFields.map(key => <li key={key}><strong>{themeFieldLabels[key]}</strong><span>{formatThemeValue(key, savedSnapshot[key])} → {rawInputs[key]!==undefined?`${rawInputs[key]||'（空值）'}px`:formatThemeValue(key, draft[key])}</span>{key==='sizing'&&Object.entries(rawInputs).filter(([id])=>id.startsWith('sizing.')).map(([id,raw])=><code key={id}>{id.slice(7)}：{raw||'（空值）'}</code>)}</li>)}</ul></details>}{validationError && <div className="theme-error-summary"><p role="alert">{validationError} 请修正后再保存；预览保留上一次有效配置。</p><ul>{Object.entries(fieldErrors).map(([key,message])=><li key={key}><button type="button" onClick={()=>revealError(key)}>{message} 定位字段</button></li>)}</ul></div>}{conflict && <><p role="alert">服务器主题已被其他成员修改。先核对并保留需要的内容，再读取最新主题重新编辑。</p>{reloadProjectTheme?<DSButton id="theme-reload-server" disabled={saving} onClick={() => setConfirmation('reload')}>放弃修改并读取最新主题</DSButton>:<p>当前环境无法读取服务器最新主题，请保留输入后重新进入项目。</p>}</>}</div>}
          <details className="theme-developer-actions"><summary>开发取用与旧数据</summary><p>复制当前有效配置用于调试；正式前端取用请在保存后发布版本并生成组件包。</p>            <DSButton variant="secondary" disabled={isHistorical ? !frozen.style : Boolean(validationError)} onClick={copyCss} icon={<Clipboard size={15} />}>
              复制 Token/CSS
            </DSButton>
            {!isHistorical && reloadProjectTheme && localStorage.getItem(projectThemeStorageKey(project.id)) && <DSButton variant="tertiary" disabled={saving} onClick={() => { if(dirty&&!window.confirm('载入本机旧主题会放弃本次未保存输入，确定继续吗？'))return;setDraft(loadProjectTheme(project));setRawInputs({});setPreviewSaved(false); setFeedback('已载入本机旧主题，保存后才会同步到工作区。'); }}>载入本机旧主题</DSButton>}
            <p>完整 CSS 来源：{isHistorical?'冻结原值':validationError?'上次有效配置':'当前编辑'}。{validationError?'当前输入无效，复制已禁用。':''}</p>
            {(isHistorical?Boolean(frozen.style):true)&&<><textarea ref={manualCode} className="theme-css-code" readOnly aria-label="完整主题 CSS" value={currentCss}/>{manualCopy&&<DSButton variant="secondary" onClick={()=>{manualCode.current?.focus();manualCode.current?.select();setFeedback('已选择完整 CSS，可使用系统复制快捷键。');}}>选择完整 CSS</DSButton>}</>}
          </details>

          </div>
          <div className="theme-save-actions theme-a4-savebar" ref={saveBar} tabIndex={-1} aria-label="主题草稿保存栏" aria-busy={saving}>
            <div><strong>{isHistorical?'冻结主题，只读':saving?'正在保存或读取主题…':dirty?`待保存 ${changedFields.length} 项修改`:'与已保存主题一致'}</strong>{(validationError||conflict)&&<p>{validationError?'存在无效输入，请修正后再保存。':'服务器主题已更新，请先核对本次修改。'}</p>}</div>
            <div className="theme-save-buttons">
            <DSButton
              variant="secondary"
              disabled={isHistorical || !dirty || saving}
              onClick={() => setConfirmation('restore')}
              icon={<RotateCcw size={15} />}
            >
              撤销本次修改
            </DSButton>
            <DSButton
              id="theme-save-draft"
              variant="primary"
              disabled={isHistorical || !dirty || Boolean(validationError) || conflict}
              onClick={() => void save()}
              loading={saving}
              icon={<Save size={15} />}
            >
              保存主题
            </DSButton>
            </div>
          </div>

        </section>
          </div>
          <div className="workspace-configuration-group" hidden={configurationGroup!=='shell'}><ProjectLayoutEditor workspace onPreviewChange={receiveLayoutPreview} /></div>
        </aside>
      </div>
      <DSDialog title={confirmation==='restore'?'撤销本次修改？':confirmation==='reload'?'放弃修改并读取最新主题？':'切换主题模式？'} open={confirmation!==null} onOpenChange={open=>!open&&setConfirmation(null)} footer={<><DSButton variant="secondary" onClick={()=>setConfirmation(null)}>保留编辑</DSButton><DSButton variant="primary" onClick={()=>{const action=confirmation;setConfirmation(null);if(action==='restore')restore();else if(action==='reload')void reloadServer();else if(action)changeMode(action);}}>确认{confirmation==='restore'?'撤销':confirmation==='reload'?'读取最新':'切换'}</DSButton></>}>
        <p>{confirmation==='restore'?'将放弃全部本次未保存输入，恢复本次编辑会话中最近保存的主题；这不代表服务器最新值，也不会解除协作冲突。':confirmation==='reload'?'将放弃全部本次未保存输入，读取服务器最新主题；不会合并两份修改。仅在读取成功后替换当前输入。':'切换深浅色模式会调整中性色；其他编辑和两种模式各自的中性色均会保留。'}</p>
      </DSDialog>
    </div>
  );
}
