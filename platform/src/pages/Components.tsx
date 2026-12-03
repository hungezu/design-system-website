import { configuredStorybookUrl } from '../services/storybook-url'
import { ComponentApiTable } from '../components/ComponentApiTable';
import {componentDisabledScope, enabledComponentVariant, buttonVariantState} from '../design-system/component-variant-state';
import {portableComponentUsage, type PortableCall} from '../data/portable-component-usage';
import { libraryAddition, libraryAdditionReferences, libraryAdditionStyles } from '../data/library-additions';
import { ComponentScenarioLinks } from '../components/SceneCompositionExamples';
import referenceIndex from '../data/generated/component-design-references.json';
import { ComponentIndex } from '../components/ComponentIndex'
import {ComponentAdmissionAction} from '../components/ComponentAdmissionAction'
import {capturedCompatibilityExports,type CompatibilityExport} from '../runtime/component-compatibility'
import { ButtonExamples } from '../components/ButtonExamples'
import { ComponentStateInspector, stateLabels } from '../components/ComponentStateInspector'
import { ResourceManagerDemo } from '../components/ResourceManagerDemo'
import { assertReleaseContext } from '../services/release-context';
import { LiveStyleInspector } from '../components/LiveStyleInspector';
import { componentMaturity } from '../data/core-quality';
import { exampleUsage } from '../services/usage-code';
import { getComponentStateSupport } from '../design-system/component-bindings';
import {
  Check,
  ExternalLink,
  List,
  Search,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { prepareComponentDirectoryReturn } from "../services/component-directory-return";
import {componentDocumentParams} from '../services/component-document-params'
import * as runtime from "../runtime";
import type { ReleaseManifest } from "../runtime";
import { canManage, useAccess } from "../app/access-context";
import { useProject } from "../app/project-context";
import { LocalTabs } from "../components/NavigationControls";
import { RuntimeExample } from "../components/RuntimeExample";
import { AppSelect } from "../components/AppSelect";
import { buttonRecipeTokens } from "../data/components/button-recipe-tokens";
import { componentAssets } from "../data/assets/components";
import {
  COMPONENT_CATALOG,
  componentDisplayName,
  COMPONENT_GROUPS,
} from "../design-system/component-catalog";
import { componentAppearanceCode, publishedVariantAllowed, publishedTableCodeAllowed, componentExampleDependencies } from '../services/component-appearance-code'
import { componentDemoVariants, componentDemoVariantAlias } from "../design-system/component-demo-variants";
import { CHART_COMPONENT_IDS } from '../data/chart-components';
import { resolveComponentStateTokens, resolveComponentTokens } from "../design-system/component-bindings";
import { resolveReleaseThemeFromCss } from "../services/theme-resolver";
import {
  previewVariablesFromTheme,
  releasePreviewVariables,
} from "../services/project-theme";
import { ComponentCodeBlock } from "../components/ComponentCodeBlock";
import { focusDocumentTarget, readDocumentAnchor } from "../services/component-document-navigation";
import { isStaticDemo } from "../services/environment";
import { DRAFT_VERSION, isDraftVersion } from "../services/release-catalog";
import { componentsForProjectContext } from "../services/component-availability";
import { PreviewScope } from "../design-system/theme/PreviewScope";
import { appPreviewVariables, appTheme } from "../design-system/theme/AppThemeScope";
import { DSSwitch as PreviewSwitch } from "../design-system/primitives/Forms";
import apiData from "../data/generated/runtime-api.json";
import "./Components.css";
import '../components/ComponentIndex.css'

export { ResourceManagerDemo };

const implementationLabels = {
  implemented: "已实现",
  migrating: "迁移中",
  planned: "规划中",
};
type ReleaseComponentEntry = {
  id: string;
  runtimeExport: string;
  compatibilityExports?:CompatibilityExport[];
  states?: string[];
  usage?: PortableCall;
  props?: Array<{ name: string; type: string; required?: boolean; description?: string }>;
};
const componentAliases: Record<string, string[]> = {
  input: ["输入框", "文本输入"],
  select: ["选择器", "下拉选择"],
  dialog: ["弹窗", "对话框"],
  drawer: ["抽屉", "侧边面板"],
  table: ["表格", "数据列表"],
  button: ["按钮", "操作"],
};

export function Components() {
  const { componentId, projectId } = useParams();
  const { project, projectTheme, theme, release, loadReleaseAsset } = useProject();
  const access = useAccess();
  const { user } = access;
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedVersion = params.get("version");
  const legacyId = params.get("component");
  const selected = COMPONENT_CATALOG.find(
    (item) => item.componentId === componentId,
  );
  const query = params.get("q") ?? "";
  const view = params.get("view") === "code" ? "code" : "preview";
  const [disabledOverride, setDisabledOverride] = useState<{context:string;value:boolean}|null>(null);
  const [buttonBlock, setButtonBlock] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [buttonVariant, setButtonVariant] = useState<
    "primary" | "secondary" | "tertiary"
  >("primary");
  const [buttonSemantic, setButtonSemantic] = useState<"default" | "danger">(
    "default",
  );
  const [buttonSize, setButtonSize] = useState<"sm" | "md" | "lg">("md");
  const [tableDensity, setTableDensity] = useState<
    "compact" | "default" | "comfortable"
  >("default");
  const [tableSelectable, setTableSelectable] = useState(false);
  const [inspectedState, setInspectedState] = useState("default");
  const [anchorMessage, setAnchorMessage] = useState("");
  const [readAttempt, setReadAttempt] = useState(0);
  const [draftConfirmation, setDraftConfirmation] = useState(false);
  const [bundle, setBundle] = useState<{
    key: string;
    manifest: ReleaseManifest;
    tokens: string;
    icons: string;
    components: ReleaseComponentEntry[];
  } | null>(null);
  const [bundleError,setBundleError]=useState<{key:string;message:string}|null>(null);
  const key = `${project.releaseProjectId}/${requestedVersion??"draft"}`;
  const error=bundleError?.key===key?bundleError.message:"";

  const isProjectScope = Boolean(projectId);
  const isDraft = isProjectScope && (!requestedVersion || isDraftVersion(requestedVersion));
  const useProjectPreview = isProjectScope && !isDraft;
  const isHistorical = useProjectPreview;
  const canConfigure = isProjectScope && !isStaticDemo && ['editor', 'project-admin'].includes(access.projectRole?.(project.id) ?? '');
  useEffect(() => setDraftConfirmation(false), [isHistorical, project.id, requestedVersion, canConfigure]);
  const enhancedTable = !isHistorical || Boolean(bundle?.key === key && bundle.components.some(item => item.runtimeExport === "DSTable" && item.props?.some(prop => prop.name === "footer")));
  const frozenProps = isHistorical && selected && bundle?.key === key
    ? bundle.components.find(item => item.id === selected.componentId)?.props ?? bundle.components.flatMap(item => item.compatibilityExports ?? []).find(item => item.componentId === selected.componentId)?.props
    : undefined;
  const demoVariantOptions = selected
    ? componentDemoVariants(selected.componentId).filter(item =>
        !(selected.componentId==='surface'&&item.id==='subtle'&&(!isHistorical||publishedVariantAllowed('appearance-subtle',frozenProps,selected.componentId))) &&
        (!isHistorical || publishedVariantAllowed(item.id, frozenProps, selected.componentId)) &&
        (!isProjectScope || componentExampleDependencies(selected.componentId,item.id).every(id => (isHistorical ? bundle?.components.some(component=>component.id===id) : project.componentIds.includes(id)))) &&
        (selected.componentId !== "table" || enhancedTable || !(item.id.startsWith("grouped-") || ["secondary","pagination"].includes(item.id))))
    : [];
  const defaultDemoVariant = !isProjectScope&&selected?.componentId==='skeleton'&&demoVariantOptions.some(item=>item.id==='card')?'card':demoVariantOptions[0]?.id ?? "default";
  const requestedDemoVariant = !isProjectScope&&selected?.componentId==='skeleton'&&params.get('variant')==='default'?'text':selected?.componentId==='surface'&&params.get('variant')==='subtle'&&demoVariantOptions.some(item=>item.id==='appearance-subtle')?'appearance-subtle':componentDemoVariantAlias(selected?.componentId??'',params.get("variant"));
  const demoVariant =
    demoVariantOptions.find((item) => item.id === requestedDemoVariant)?.id ??
    defaultDemoVariant;
  const exampleControlContext = `${projectId??'public'}/${requestedVersion??'current'}/${componentId??''}/${demoVariant}`;
  const disabledScope=componentDisabledScope(componentId??'',demoVariant);
  const disabled=disabledOverride?.context===exampleControlContext?disabledOverride.value:disabledScope==='control';
  const setDisabled=(value:boolean)=>{
    setDisabledOverride({context:exampleControlContext,value});
    if(!value&&disabledScope==='control')setUrlValue('variant',enabledComponentVariant(demoVariant,defaultDemoVariant));
  };
  const choiceControls = !!selected && isChoiceId(selected.componentId)
    && (!isHistorical || publishedVariantAllowed('choice-button-outline', frozenProps));
  const requestedChoiceStyle=choiceControls?readChoiceStyle(params,demoVariant):undefined
  const choiceStyle=requestedChoiceStyle&&isHistorical&&requestedChoiceStyle.appearance!=='default'&&!publishedVariantAllowed('choice-'+requestedChoiceStyle.appearance,frozenProps,selected?.componentId)?{...requestedChoiceStyle,appearance:'default' as const}:requestedChoiceStyle;
  const supportedChoiceAppearances=choiceControls?choiceAppearances.filter(item=>!isHistorical||publishedVariantAllowed('choice-'+item.value,frozenProps,selected?.componentId)):[]
  const stateOptions = choiceControls ? demoVariantOptions.filter(item => !item.id.startsWith('choice-')) : demoVariantOptions;
  useEffect(()=>{
    if(legacyId||(isHistorical&&bundle?.key!==key))return
    const next=componentDocumentParams(params,componentId??null,componentId??null,choiceControls)
    if(selected?.componentId==='surface'&&next.get('variant')==='subtle'&&demoVariantOptions.some(item=>item.id==='appearance-subtle'))next.set('variant','appearance-subtle')
    if(isHistorical&&next.has('appearance')&&!publishedVariantAllowed('choice-'+next.get('appearance'),frozenProps,selected?.componentId))next.delete('appearance')
    if(next.get('variant')?.startsWith('choice-')&&!demoVariantOptions.some(item=>item.id===next.get('variant')))next.delete('variant')
    if(next.toString()!==params.toString())navigate({pathname:location.pathname,search:next.size?'?'+next:'',hash:location.hash},{replace:true,state:location.state})
  },[legacyId,isHistorical,bundle?.key,key,componentId,params,choiceControls,frozenProps,selected?.componentId,demoVariantOptions,navigate,location.pathname,location.hash,location.state])

  useEffect(() => {
    setBundleError(null);
    setBundle(null);
    if (!release || !useProjectPreview || release.version !== requestedVersion) {
      return;
    }
    let active = true;
    Promise.all([
      loadReleaseAsset<ReleaseManifest>("manifest.json"),
      loadReleaseAsset<string>("tokens.css"),
      loadReleaseAsset<unknown>("icons.json"),
      loadReleaseAsset<{ availableComponents?: ReleaseComponentEntry[] }>("components.json"),
    ])
      .then(([manifest, tokens, icons, components]) => {
        assertReleaseContext(tokens,manifest,project.releaseProjectId,release.version);
        capturedCompatibilityExports(components,manifest.availableComponents);
        if (active) {
          setBundle({
            key,
            manifest,
            tokens: tokens.replace(/:root,\s*/g, ""),
            icons: JSON.stringify(icons),
            components: components.availableComponents ?? [],
          });
          setBundleError(null);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setBundle(null);
          setBundleError({key,message:caught instanceof Error ? caught.message : String(caught)});
        }
      });
    return () => {
      active = false;
    };
  }, [release, key, loadReleaseAsset, useProjectPreview, project.releaseProjectId, requestedVersion, readAttempt]);

  const available = (name: string) => Object.hasOwn(runtime, name);
  const catalog = useMemo(
    () => {
      if (!isProjectScope) return COMPONENT_CATALOG;
      if (useProjectPreview) return bundle?.key === key ? componentsForProjectContext(COMPONENT_CATALOG, bundle.manifest.availableComponents.map((item) => item.id),bundle.manifest.availableComponents.map(item=>item.id),capturedCompatibilityExports({availableComponents:bundle.components},bundle.manifest.availableComponents).map(item=>item.componentId)) : [];
      return componentsForProjectContext(COMPONENT_CATALOG, project.componentIds);
    },
    [bundle, isProjectScope, key, project.componentIds, useProjectPreview],
  );
  const filtered = useMemo(
    () =>
      catalog.filter((item) => {
        const assetMeta = componentAssets.find(
          (assetItem) =>
            assetItem.id === item.componentId ||
            assetItem.id === `component-${item.componentId}`,
        );
        return `${item.componentId} ${item.runtimeExport} ${componentDisplayName(item.componentId)} ${item.group} ${assetMeta?.name ?? ""} ${assetMeta?.tags?.join(" ") ?? ""} ${(componentAliases[item.componentId] ?? []).join(" ")}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
      }),
    [catalog, query],
  );
  const requestedCategory=params.get("category");
  const category=COMPONENT_GROUPS.find(group=>group===requestedCategory)??null;
  const indexItems=category?filtered.filter(item=>item.group===category):filtered;
  const asset = selected
    ? componentAssets.find(
        (item) =>
          item.id === selected.componentId ||
          item.id === `component-${selected.componentId}`,
      )
    : null;
  const storybookUrl = configuredStorybookUrl(asset?.bindings?.storybook?.url)
  const capturedStates = bundle?.key === key
    ? bundle.components.find(item => item.id === selected?.componentId)?.states
    : undefined;
  const stateSupport = selected && (!isHistorical || Array.isArray(capturedStates))
    ? getComponentStateSupport(selected.componentId, isHistorical ? capturedStates : undefined)
    : [];
  const stateNames = (status: 'implemented' | 'not-applicable') => stateSupport
    .filter(item => item.status === status).map(item => stateLabels[item.state] ?? item.state).join('、');
  const activeTheme = isProjectScope
    ? useProjectPreview && bundle?.key === key
      ? resolveReleaseThemeFromCss(bundle.tokens, project)
      : theme
    : appTheme;
  const inspectableStates = selected
    ? Array.from(new Set(["default", ...selected.states]))
    : [];
  const frozenCss = isHistorical && bundle?.key === key ? bundle.tokens : undefined;
  const previewVariables = isHistorical
    ? frozenCss === undefined ? {} : releasePreviewVariables(frozenCss)
    : isProjectScope ? previewVariablesFromTheme(activeTheme, projectTheme) : appPreviewVariables;
  const previewStyle = previewVariables as CSSProperties;
  const stateTokenRows = selected
    ? resolveComponentStateTokens(
        selected,
        selected.componentId === "table" ? "selected" : inspectedState,
        activeTheme.values,
        activeTheme.sources,
        { variant: buttonVariant, semantic: buttonSemantic },
        { variables: previewVariables, frozenCss },
      )
    : [];
  const generatedApi = selected
    ? useProjectPreview && bundle?.key === key
      ? frozenProps ?? []
      : ((apiData as Record<string, { name: string; type: string; required: boolean; description?: string }[]>)[selected.runtimeExport] ?? [])
    : [];
  const api = generatedApi.map((prop) => {
    const schema = asset?.bindings?.react?.props[prop.name];
    return {
      ...prop,
      description: prop.description ?? schema?.description ?? "以组件类型定义为准。",
      defaultValue:
        schema?.default === undefined ? "—" : String(schema.default),
    };
  });
  const directUsage = selected && (!isHistorical || (selected.componentId==='table'?publishedTableCodeAllowed(frozenProps,demoVariant):frozenProps?.some(prop => prop.name === 'appearance')))
    ? componentAppearanceCode(selected.componentId, demoVariant, disabled, isProjectScope ? project.id : undefined, choiceStyle,selected.componentId==='table'?{density:tableDensity,selectable:tableSelectable}:undefined,selected.componentId==='button'?{variant:buttonVariant,semantic:buttonSemantic,size:buttonSize,loading:buttonLoading,block:buttonBlock}:undefined)
    : undefined;
  const fullPreviewCode = (selected ? exampleUsage('ComponentExample', {id:selected.componentId,demoVariant,disabled,choiceStyle,buttonVariant,buttonSemantic,buttonSize,buttonLoading,buttonBlock,tableDensity,tableSelectable}, previewStyle as Record<string,string>, {project:isProjectScope?project.id:'global',version:isProjectScope?(isHistorical?release?.version??'unknown':'draft'):'baseline'}) : '');
  const tokenRows = selected
    ? resolveComponentTokens(selected, activeTheme.values, activeTheme.sources)
    : [];
  const recipeRows =
    selected?.componentId === "button" ? buttonRecipeTokens : [];
  const related = selected
    ? catalog.filter(
        (item) =>
          item.group === selected.group &&
          item.componentId !== selected.componentId,
      ).slice(0, 5)
    : [];
  const versionSupports =
    selected &&
    bundle?.key === key &&
    bundle.manifest.availableComponents.some(
      (item) => item.runtimeExport === selected.runtimeExport,
    );
  const tocItems = useMemo(() => {
    if (!selected)
      return COMPONENT_GROUPS.map((group, index) => ({
        id: `group-${index}`,
        label: group,
      }));
    return [
      { id: "example", label: "示例与必要状态" },
      { id: "purpose", label: "用途与限制" },
      ...(selected.componentId === "button"
        ? [
            { id: "button-variants", label: "样式变体" },
            { id: "button-sizes", label: "按钮尺寸" },
            { id: "button-icons", label: "图标按钮" },
            { id: "button-states", label: "状态与风险" },
          ]
        : [{ id: "states", label: "变体与状态" }]),
      { id: "usage", label: "使用方法" },
      { id: "developer", label: "代码 / API / Token" },
      { id: "state-inspector", label: "诊断与来源证据" },
      ...(canManage(user.role)
        ? [{ id: "management", label: "管理信息" }]
        : []),
      { id: "related", label: "相关组件" },
    ];
  }, [selected, user.role]);
  const [activeSection, setActiveSection] = useState(tocItems[0]?.id ?? "");

  useEffect(() => {
    const updateActiveSection = () => {
      const threshold = isProjectScope ? 206 : 160;
      let current = tocItems[0]?.id ?? "";
      tocItems.forEach((item) => {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= threshold)
          current = item.id;
      });
      setActiveSection(current);
    };
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveSection);
  }, [isProjectScope, tocItems]);

  useEffect(() => {
    setAnchorMessage("");
    if (!location.hash || (useProjectPreview && bundle?.key !== key)) return;
    const id = readDocumentAnchor(location.hash);
    const allowed = new Set([...tocItems.map(item => item.id), 'states', 'component-code', 'component-full-preview', 'component-tokens']);
    let feedbackFrame: number | undefined;
    const frame = window.requestAnimationFrame(() => {
      const target = id && allowed.has(id) ? document.getElementById(id) : null;
      if (target) focusDocumentTarget(target);
      else {
        setAnchorMessage(id === 'management' && !canManage(user.role)
          ? '当前账号没有查看管理信息的权限。可继续查阅示例、使用规则和公开 API。'
          : '当前范围中没有这个章节，或已被查找条件隐藏。请使用本页目录或返回组件目录。');
        feedbackFrame = window.requestAnimationFrame(() => document.getElementById('component-anchor-feedback')?.focus({ preventScroll: true }));
      }
    });
    return () => { window.cancelAnimationFrame(frame); if (feedbackFrame !== undefined) window.cancelAnimationFrame(feedbackFrame) };
  }, [location.hash, location.key, useProjectPreview, bundle?.key, key, tocItems, user.role]);

  useEffect(() => {
    setDisabledOverride(null);
    setButtonBlock(false);
    setButtonLoading(false);
    setButtonVariant("primary");
    setButtonSemantic("default");
    setButtonSize("md");
    setDraftConfirmation(false);
    setTableDensity("default");
    setTableSelectable(false);
    setInspectedState("default");
  }, [componentId, isDraft, isProjectScope, project.id, release?.version]);

  useEffect(()=>{
    if(componentId!=='button')return;
    const state=buttonVariantState(demoVariant);
    setButtonVariant(state.variant);setButtonSemantic(state.semantic);
  },[componentId,demoVariant]);

  const componentBase = isProjectScope
    ? `/projects/${project.id}/components`
    : "/components";
  const documentHref = (base: string, id: string | null = null, search = params) => {
    const next = componentDocumentParams(search,componentId??legacyId??null,id);
    return `${base}${id ? `/${id}` : ''}${next.size ? `?${next}` : ''}`;
  };
  const componentHref = (id: string | null = null) => documentHref(componentBase, id);
  const categoryHref=(group?:string)=>{const next=new URLSearchParams(params);next.delete("category");if(group)next.set("category",group);return documentHref(componentBase,null,next)};
  const publicParams = new URLSearchParams(params); publicParams.delete('version');
  const publicHref = documentHref('/components', componentId ?? null, publicParams);
  const source = location.state?.componentSource as { pathname?: string; search?: string; hash?: string } | undefined;
  const sourceProjectId = source?.pathname?.match(/^\/projects\/([^/]+)\/components(?:\/[^/]+)?$/)?.[1];
  const canReturn = sourceProjectId && access.visibleProjectIds?.includes(sourceProjectId);
  const sourceLocation = { pathname: location.pathname, search: location.search, hash: location.hash };
  const startSource = typeof location.state?.a1ReturnTo === 'string' ? location.state.a1ReturnTo as string : '';
  const startProject = /^\/(?:quick-start)?(?:\?|$)/.test(startSource) ? new URLSearchParams(startSource.split('?')[1] ?? '').get('project') : null;
  const canReturnToStart = Boolean(startProject && access.visibleProjectIds?.includes(startProject));
  const codeContext = `${location.pathname}/${key}/${bundle?.key ?? ''}/${readAttempt}/${demoVariant}/${params.toString()}`;
  const frozenRows = isHistorical && bundle?.key === key ? bundle.components : []
  const capturedCall = selected && (frozenRows.find(item=>item.id===selected.componentId)?.usage
    ?? frozenRows.flatMap(item=>item.compatibilityExports??[]).find(item=>item.componentId===selected.componentId)?.usage)
  let call = selected && (isHistorical ? capturedCall : portableComponentUsage(selected.componentId))
  if (selected?.componentId === 'button' && call && !isHistorical) {
    call = {...call, exampleJsx: '<><DSButton variant="'+buttonVariant+'" semantic="'+buttonSemantic+'" size="'+buttonSize+'"'+
      (disabled?' disabled':'')+(buttonLoading?' loading':'')+(buttonBlock?' style={{width:"100%"}}':'')+
      ' onClick={()=>setSubmitted(true)}>提交</DSButton><output>{submitted && "已提交"}</output></>'}
  }
  const packageName = '@design-workspace/'+(isProjectScope ? project.id : 'catalog-acceptance')
  const intro = isHistorical ? '' : isProjectScope ? '// 项目发布后请安装对应版本的前端包。\n' : '// 演示使用完整组件包。接入项目时改为已下载的项目包名。\n'
  const minimalCode = isProjectScope && selected && !demoVariantOptions.length ? '// 此项目包尚未收录组合示例所需的全部组件。请查看公共示例，或由项目管理员确认收录后使用。' : (isHistorical && !capturedCall ? undefined : directUsage) ?? (selected && call
    ? intro + (call.setup?.includes('React.') || call.exampleJsx.includes('React.') ? "import * as React from 'react'\n" : '') +
      "import { ProjectTheme, "+selected.runtimeExport+" } from '"+packageName+"'\nimport '"+packageName+"/style.css'\n\nexport function Example() {\n  "+
      (call.setup ? call.setup+'\n  ' : '')+'return <ProjectTheme>'+call.exampleJsx+'</ProjectTheme>\n}'
    : '// 该版本的资料未捕获此组件的调用示例。请核对该版本包根的导出和类型。')
  if (!componentId && legacyId)
    return <Navigate replace to={componentHref(legacyId) + location.hash} state={location.state} />;
  if (useProjectPreview && !error && bundle?.key !== key)
    return <div className="page"><p role="status">正在读取冻结版本 {requestedVersion}…</p></div>;
  if (useProjectPreview && error)
    return <div className="page component-read-state"><h1>冻结版本读取失败</h1><p role="alert">{error}</p><p>仍保持 {project.name} / {requestedVersion}，没有使用公共基线或当前草稿替代。</p><div className="component-document-actions"><runtime.DSButton onClick={() => { setBundleError(null); setBundle(null); setReadAttempt(value => value + 1) }}>重新读取此版本</runtime.DSButton><Link to={publicHref} state={{ componentSource: sourceLocation }}>查看公共基线</Link><Link to={componentHref()}>返回此版本组件目录</Link></div></div>;
  if (
    componentId &&
    (!selected || !catalog.some((item) => item.componentId === componentId))
  )
    return (
      <div className="component-doc-layout component-doc-layout--state">
        <div className="component-doc-main">
          <h1>组件不可用</h1>
          <p>{useProjectPreview ? `该组件未包含在冻结版本 v${release?.version ?? ''} 中。可切换到当前草稿查看源码实现。` : '该组件不存在，或未被当前项目启用。'}</p>
          {isProjectScope && selected && <ComponentAdmissionAction key={project.id+componentId+requestedVersion} project={project} componentId={componentId} historical={useProjectPreview}/>}
          <div className="component-document-actions"><Link to={componentHref()} state={location.state}>返回组件目录</Link>{isProjectScope && <Link to={publicHref} state={{ componentSource: sourceLocation }}>查看公共组件资料</Link>}</div>
        </div>
      </div>
    );

  const pageContents = (
      <details className="component-doc-toc" aria-label="本页目录">
        <summary className="component-doc-toc__title">
          <List size={15} aria-hidden="true" />
          <strong>本页内容</strong>
        </summary>
        <nav>
          {tocItems.map((item) => (
            <Link
              key={item.id}
              to={{ pathname: location.pathname, search: location.search, hash: `#${item.id}` }}
              state={location.state}
              aria-current={activeSection === item.id ? "location" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </details>
  );
  const setUrlValue = (name: string, value: string | null) => {
    const copy = new URLSearchParams(params);
    copy.delete("component");
    if (name === 'variant' && choiceControls && demoVariant.startsWith('choice-') && !copy.has('appearance')) {
      copy.set('appearance', demoVariant.slice(7));
    }
    if (value) copy.set(name, value);
    else copy.delete(name);
    navigate({ pathname: location.pathname, search: copy.size ? `?${copy}` : '', hash: location.hash }, { replace: true, state: location.state });
  };
  const withPreviewContext = (content: ReactNode, previewKey: string, inspectionId?:string) => {
    const scoped = <PreviewScope vars={previewStyle} inspectionId={inspectionId}>{content}</PreviewScope>;
    if (!useProjectPreview) return scoped;
    if (error) return <p role="alert">预览读取失败：{error}</p>;
    if (bundle?.key !== key) return <p role="status">正在读取冻结版本预览…</p>;
    return <runtime.DesignSystemProvider key={previewKey} manifest={bundle.manifest} tokens={bundle.tokens} icons={bundle.icons}>{scoped}</runtime.DesignSystemProvider>;
  };
  const renderSelectedExample = (variant: string, inspect = false) => {
    if (!selected) return null;
    return withPreviewContext(<RuntimeExample
      key={`${isProjectScope ? key : "baseline"}/${selected.componentId}/${variant}`}
      id={selected.componentId} demoVariant={variant} disabled={inspect && disabled} choiceStyle={inspect ? choiceStyle : undefined} buttonBlock={buttonBlock}
      buttonLoading={buttonLoading} buttonSize={buttonSize}
      buttonVariant={inspect?buttonVariant:buttonVariantState(variant).variant} buttonSemantic={inspect?buttonSemantic:buttonVariantState(variant).semantic} tableDensity={tableDensity} tableSelectable={tableSelectable}
    />, `${key}/${selected.componentId}/${variant}`, inspect?"component-primary-preview":undefined);
  };
  return (
    <div className={`component-doc-layout${selected ? " component-doc-layout--detail" : " component-index-layout"}`}>
      {selected && (
            <header className="component-doc-heading">
              <p>
                {isProjectScope ? "项目组件" : "公共组件"} / {selected.group}
              </p>
              <div className="component-heading-row">
                <h1>
                  {componentDisplayName(selected.componentId)}
                </h1>
                <div className="component-document-actions">
                  <Link className="secondary-action"
                    to={isProjectScope ? publicHref : canReturn ? source as { pathname: string; search: string; hash: string } : '/projects'}
                    state={isProjectScope ? { componentSource: sourceLocation } : undefined}>
                    {isProjectScope ? "查看通用基线" : canReturn ? "返回原项目与版本" : "选择项目查看"}
                  </Link>
                  {isHistorical && canConfigure && <runtime.DSButton onClick={() => setDraftConfirmation(true)}>前往草稿配置</runtime.DSButton>}
                  {!isProjectScope && canReturnToStart && <Link to={startSource}>返回起步任务</Link>}
                </div>
              </div>
              <p>
                {asset?.description ?? "面向桌面 Web 场景的可复用组件。"}
                {isProjectScope
                  ? isDraft ? " 当前示例应用项目草稿变量。" : ` 当前示例读取冻结版本 v${release?.version ?? ''}。`
                  : " 默认示例使用通用基线。"}
              </p>
              <div className="component-context-tags"><span>{isProjectScope ? project.name : '公共基线'} · {isProjectScope ? isDraft ? 'draft' : requestedVersion : 'baseline'}</span><span>{selected.runtimeExport} · Web</span>{isHistorical && <span>冻结只读 · 示例可本地操作</span>}</div>
              {!isProjectScope && selected.componentId.endsWith('-chart') && <p>在项目中使用：选择项目，由项目管理员在概览收录图表到草稿，再发布新版本并生成匹配组件包。<Link to="/projects">选择项目</Link></p>}
              {selected.implementation !== "implemented" && (
                <span className="component-status-warning">
                  {implementationLabels[selected.implementation]}
                </span>
              )}
              {pageContents}
            </header>
      )}
      <details className="component-doc-mobile-nav"><summary>组件目录 · {selected?componentDisplayName(selected.componentId):'全部组件'}</summary><label className="component-doc-search">移动端搜索组件<input value={query} onChange={event => setUrlValue('q', event.target.value || null)} placeholder="名称或分类" /></label><nav aria-label="移动端组件目录">{filtered.map(item=><Link key={item.componentId} to={componentHref(item.componentId)} state={location.state} aria-current={item.componentId===componentId?'page':undefined}>{componentDisplayName(item.componentId)}</Link>)}</nav>{!filtered.length && <p>没有匹配组件。<button type="button" onClick={() => setUrlValue('q', null)}>清除移动端搜索</button></p>}</details>
      <details className="component-doc-mobile-toc"><summary>本页内容</summary><nav aria-label="移动端本页内容">{tocItems.map(item => <Link key={item.id} to={{ pathname: location.pathname, search: location.search, hash: `#${item.id}` }} state={location.state}>{item.label}</Link>)}</nav></details>
      {selected ? <aside className="component-doc-nav" aria-label="组件目录">
        <Link to={componentHref()} state={location.state} className="component-doc-all" onClick={event => {
          const directory = prepareComponentDirectoryReturn({ ...location, account: access.user.id }, event);
          if (directory) {
            event.preventDefault();
            navigate(directory, { state: location.state });
          }
        }}>
          全部组件
        </Link>
        <label className="component-doc-search">
          <span>搜索组件</span>
          <span className="component-doc-search__field">
            <Search size={14} />
            <input
              value={query}
              onChange={(event) => setUrlValue("q", event.target.value || null)}
              placeholder="名称或分类"
            />
          </span>
        </label>
        {COMPONENT_GROUPS.map((group) => {
          const items = filtered.filter((item) => item.group === group);
          return items.length ? (
            <section key={group}>
              <h2>{group}</h2>
              {items.map((item) => (
                <Link
                  key={item.componentId}
                  aria-current={
                    selected?.componentId === item.componentId
                      ? "page"
                      : undefined
                  }
                  title={item.runtimeExport.replace(/^DS/, "")}
                  to={componentHref(item.componentId)} state={location.state}
                >
                  <span>{componentDisplayName(item.componentId)}</span>
                  {item.implementation !== "implemented" && (
                    <small>{implementationLabels[item.implementation]}</small>
                  )}
                </Link>
              ))}
            </section>
          ) : null;
        })}
        {!filtered.length && (
          <div className="component-search-empty">
            <strong>没有匹配组件</strong>
            <span>可尝试中文名称、英文名称或组件标识。</span>
            <button type="button" onClick={() => setUrlValue("q", null)}>
              清除搜索
            </button>
          </div>
        )}
      </aside> : <aside className="component-index-nav"><nav aria-label="组件分类"><Link to={categoryHref()} state={location.state} aria-current={!category?"page":undefined}><span>全部组件</span>{!category&&<Check size={14} aria-hidden="true"/>}</Link>{COMPONENT_GROUPS.filter(group=>catalog.some(item=>item.group===group)).map(group=><Link key={group} to={categoryHref(group)} state={location.state} aria-current={category===group?"page":undefined}><span>{group}</span>{category===group&&<Check size={14} aria-hidden="true"/>}</Link>)}</nav></aside>}

      <div className="component-doc-main">
        <div id="component-anchor-feedback" className="component-anchor-feedback" role="alert" tabIndex={-1} hidden={!anchorMessage}>{anchorMessage}<Link to={{ pathname: location.pathname, search: location.search, hash: selected ? '#example' : '' }} state={location.state}>{selected ? "查看当前示例" : "查看组件目录"}</Link></div>
        {!selected ? (
          <>
            <header className="component-index-heading">
              <h1 tabIndex={-1} data-a1-title>组件</h1>
              <p>{isProjectScope?"查看本项目与版本已收录的组件。选择组件后查看真实交互、用法与 API。":"浏览跨项目复用的组件能力。选择组件后可先查看交互与用法，再按需展开 API、代码和 Token。"}</p>
              {canReturnToStart&&<Link to={startSource}>返回起步任务</Link>}
              {isProjectScope&&!isHistorical&&CHART_COMPONENT_IDS.some(id=>!project.componentIds.includes(id))&&<p className="component-index-scope">当前草稿未收录全部图表。<Link to={`/projects/${project.id}?version=${DRAFT_VERSION}#project-charts`}>查看图表收录</Link></p>}
            </header>
            <label className="component-index-search"><Search size={22} aria-hidden="true"/><input aria-label="搜索组件" value={query} onChange={event=>setUrlValue("q",event.target.value||null)} placeholder="搜索组件名称或分类"/></label>
            {indexItems.length?<ComponentIndex account={access.user.id} items={indexItems} href={componentHref} state={location.state} projectScope={isProjectScope}/>:<section className="component-search-empty"><strong>没有匹配组件</strong><p>可调整搜索词或切换分类。</p>{query&&<button type="button" onClick={()=>setUrlValue("q",null)}>清除搜索</button>}</section>}
          </>
        ) : (
          <>
            <section id="example" className="component-example">
              <h2 className="sr-only">示例与必要状态</h2>
              {!available(selected.runtimeExport) || !demoVariantOptions.length ? (
                <div className="component-doc-notice">
                  {!available(selected.runtimeExport) ? '此组件尚未实现，不展示伪造预览或安装代码。' : <>此项目尚未收录组合示例所需的组件。可查看下方 API，或<Link to={publicHref}>查看公共示例</Link>。</>}
                </div>
              ) : (
                <LocalTabs
                  appearance="underline"
                  selectedKey={view}
                  onSelectionChange={(next) =>
                    setUrlValue("view", next === "preview" ? null : next)
                  }
                  items={[
                    {
                      id: "preview",
                      label: "预览",
                      content: (
                        <div
                          className="component-doc-playground"
                          data-demo-variant={demoVariant}
                          data-component-id={selected.componentId}
                        >
                          {choiceControls && choiceStyle && <div className="component-appearance-bar" role="group" aria-label="选择控件外观">
                            {supportedChoiceAppearances.map(item => <button key={item.value} type="button" aria-pressed={choiceStyle.appearance === item.value} onClick={() => setUrlValue('appearance', item.value)}>{item.label}</button>)}
                          </div>}
                          <div className="component-doc-preview">
                            <div className="component-doc-preview__stage">
                              {renderSelectedExample(demoVariant, true)}
                            </div>
                          </div>
                          {selected.componentId === "button" && (
                            <aside>
                              <h3>交互配置</h3>
                              <div className="component-preview-toggle">
                                <PreviewSwitch
                                  label="块级按钮"
                                  checked={buttonBlock}
                                  onChange={setButtonBlock}
                                />
                              </div>
                              <div className="component-preview-toggle">
                                <PreviewSwitch
                                  label="禁用"
                                  checked={disabled}
                                  onChange={setDisabled}
                                />
                              </div>
                              <div className="component-preview-toggle">
                                <PreviewSwitch
                                  label="加载中"
                                  checked={buttonLoading}
                                  onChange={setButtonLoading}
                                />
                              </div>
                              <label>
                                尺寸
                                <AppSelect
                                  aria-label="按钮尺寸"
                                  value={buttonSize}
                                  onChange={(event) =>
                                    setButtonSize(
                                      event.target.value as "sm" | "md" | "lg",
                                    )
                                  }
                                >
                                  <option value="sm">小</option>
                                  <option value="md">中</option>
                                  <option value="lg">大</option>
                                </AppSelect>
                              </label>
                              <label>
                                操作层级
                                <AppSelect
                                  aria-label="按钮操作层级"
                                  value={buttonVariant}
                                  onChange={(event) =>
                                    setButtonVariant(
                                      event.target.value as
                                        | "primary"
                                        | "secondary"
                                        | "tertiary",
                                    )
                                  }
                                >
                                  <option value="primary">主要</option>
                                  <option value="secondary">次要</option>
                                  <option value="tertiary">辅助</option>
                                </AppSelect>
                              </label>
                              <label>
                                语义
                                <AppSelect
                                  aria-label="按钮语义"
                                  value={buttonSemantic}
                                  onChange={(event) =>
                                    setButtonSemantic(
                                      event.target.value as "default" | "danger",
                                    )
                                  }
                                >
                                  <option value="default">默认</option>
                                  <option value="danger">危险</option>
                                </AppSelect>
                              </label>
                            </aside>
                          )}
                          {selected.componentId !== "button" && (
                            <aside>
                              <h3>交互配置</h3>
                              {choiceControls && choiceStyle && <>
                                <label>尺寸<AppSelect aria-label="选择控件尺寸" value={choiceStyle.size} onChange={e => setUrlValue('size', e.target.value)}>
                                  <option value="sm">小号</option><option value="md">中号</option><option value="lg">大号</option>
                                </AppSelect></label>
                                {selected.componentId !== 'checkbox' && <label>排列<AppSelect aria-label="选项排列" value={choiceStyle.orientation ?? 'auto'} onChange={e => setUrlValue('orientation', e.target.value === 'auto' ? null : e.target.value)}>
                                  <option value="auto">随外观</option><option value="horizontal">横向</option><option value="vertical">纵向</option>
                                </AppSelect></label>}
                              </>}
                              {stateOptions.filter((item) => componentDisabledScope(selected.componentId,item.id)!=='control').length > 1 && (
                                <label>
                                  {choiceControls ? '示例状态' : '示例变体'}
                                  <AppSelect
                                    aria-label={`${componentDisplayName(selected.componentId)}示例变体`}
                                    value={demoVariant.startsWith('choice-') ? (selected.componentId === 'checkbox' ? 'checked' : 'selected') : disabledScope==='control' ? enabledComponentVariant(demoVariant,defaultDemoVariant) : demoVariant}
                                    onChange={(event) =>
                                      setUrlValue(
                                        "variant",
                                        event.target.value === defaultDemoVariant
                                          ? null
                                          : event.target.value,
                                      )
                                    }
                                  >
                                    {stateOptions
                                      .filter((item) => componentDisabledScope(selected.componentId,item.id)!=='control')
                                      .map((item) => (
                                        <option value={item.id} key={item.id}>
                                          {item.label}
                                        </option>
                                      ))}
                                  </AppSelect>
                                </label>
                              )}
                              {demoVariantOptions.some((item) => item.id === "disabled") && (
                                <div className="component-preview-toggle">
                                  <PreviewSwitch
                                    label="禁用"
                                    checked={disabled}
                                    onChange={setDisabled}
                                  />
                                </div>
                              )}
                              <p className="component-preview-note">
                                配置只作用于当前示例，不修改组件或项目数据。
                              </p>
                            </aside>
                          )}
                        </div>
                      ),
                    },
                    {
                      id: "code",
                      label: "代码",
                      content: (
                        <ComponentCodeBlock code={minimalCode} label="组件调用代码" contextKey={codeContext} />
                      ),
                    },
                  ]}
                />
              )}
              {!isHistorical && <ComponentScenarioLinks componentId={selected.componentId} projectId={isProjectScope ? project.id : undefined} approved={isProjectScope ? project.componentIds : undefined} />}
            </section>


              

            {selected.componentId === "button" && <details className="component-original-examples"><summary>更多按钮示例与代码</summary><span id="states" tabIndex={-1}>按钮状态示例</span>
            {selected.componentId === "button" &&
              (useProjectPreview ? (
                !error && bundle?.key === key ? (
                  <runtime.DesignSystemProvider
                    manifest={bundle.manifest}
                    tokens={bundle.tokens}
                    icons={bundle.icons}
                  >
                    <PreviewScope vars={previewStyle}>
                      <ButtonExamples key={`examples/${key}`} />
                    </PreviewScope>
                  </runtime.DesignSystemProvider>
                ) : null
              ) : (
                <PreviewScope vars={previewStyle}>
                  <ButtonExamples key="examples/baseline" />
                </PreviewScope>
              ))}

            </details>}

            {selected.componentId === "table" && (
              <>
                <p className="component-doc-notice">
                  以下管理操作仅修改当前示例数据，不写入项目或已发布版本。
                </p>
                {withPreviewContext(<ResourceManagerDemo
                  key={key} projectName={isProjectScope ? project.name : "通用示例"}
                />, `resource-manager/${key}`)}
              </>
            )}

            {selected.componentId !== "button" && (
              <section id="states" className="component-variant-docs">
                <h2>{choiceControls ? '外观对照' : '变体、尺寸与状态'}</h2>
                <p>
                  按真实组件能力分组展示，切换和操作只作用于当前示例。
                </p>
                <div
                  className="component-variant-gallery"
                  data-component-id={selected.componentId}
                >
                  {(choiceControls ? demoVariantOptions.filter(item => item.id.startsWith('choice-')) : demoVariantOptions).map((item) => (
                    <article key={item.id} className="component-variant-example">
                      <h3>{item.label}</h3>
                      <div className="component-variant-example__canvas">
                        {renderSelectedExample(item.id)}
                      </div>
                    </article>
                  ))}
                </div>
                {choiceControls && <>
                  <h2 className="component-state-gallery-title">尺寸与状态</h2>
                  <div className="component-variant-gallery" data-component-id={selected.componentId}>
                    {stateOptions.map(item => <article key={item.id} className="component-variant-example">
                      <h3>{item.label}</h3><div className="component-variant-example__canvas">{renderSelectedExample(item.id)}</div>
                    </article>)}
                  </div>
                </>}
              </section>
            )}


            <details className="developer-details">
                <summary>状态适用性</summary>
                {stateSupport.length ? <>
                  <p>支持状态　{stateNames('implemented') || '无'}</p>
                  {stateNames('not-applicable') && <p>不适用状态　{stateNames('not-applicable')}</p>}
                </> : <p>此冻结版本未记录独立状态清单。</p>}
              </details>
            <section id="purpose" className="component-purpose"><h2>用途与限制</h2>{selected.componentId === "button" ? <p>用于保存、提交等即时操作；前往页面或位置使用链接。同一区域突出一个关键动作。业务校验、权限与危险操作确认仍由所属流程负责。</p> : <><p>{asset?.semantic ?? asset?.description ?? "按当前组件 API 和任务语义使用。"}</p><p>示例只改变本页局部状态；适用状态和限制以该组件的真实能力及下方使用规则为准。</p></>}</section>

            <section id="usage">
              <h2>使用方法</h2>
              <p>
                {asset?.semantic ??
                  "在满足任务语义时使用该组件，并保持项目主题与交互约束。"}
              </p>
              {asset?.rules?.length ? (
                <ul className="component-rule-list">
                  {asset.rules.map((rule) => (
                    <li key={rule}>
                      <Check size={16} />
                      {rule}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>具体使用规则仍在整理中。</p>
              )}
            </section>

            <details id="developer" className="component-developer developer-details" key={selected.componentId}>
              <summary>代码 / API / Token</summary>
              <h3 id="component-code">从前端包调用</h3>
              <p>从已安装的项目包导入此组件，并加载同一包的样式。</p>
              <ComponentCodeBlock code={minimalCode} label="当前调用代码" contextKey={codeContext} />
              <details id="component-full-preview" className="developer-details"><summary>完整网站预览代码与当前解析变量</summary><p>包含网站演示入口与本页解析变量，可在网站源码环境中复现预览。</p><ComponentCodeBlock code={fullPreviewCode} label="完整网站预览代码" contextKey={codeContext} /></details>
              <section>
                <h2>API Reference</h2>
                <p>
                  代码名称：<code>{selected.runtimeExport}</code>
                </p>
                <ComponentApiTable properties={api} />
              </section>
              <section>
                <h2 id="component-tokens">Recipe 与 Token</h2>
                <p>
                  Recipe：<code>{selected.recipeId}</code>
                </p>
                <div className="component-token-table">
                  {tokenRows.map((row) => (
                    <div key={row.slot}>
                      <span>{row.slot}</span>
                      <code>{row.tokenId}</code>
                      <code>{row.value || "未定义"}</code>
                    </div>
                  ))}
                  {recipeRows.map((token) => (
                    <div key={token.id}>
                      <span>Button Recipe</span>
                      <code>{token.id}</code>
                      <code>{activeTheme.values[token.id]}</code>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h2>Accessibility</h2>
                <ul>
                  {(
                    asset?.accessibility ?? [
                      "支持键盘操作与清晰的 focus-visible。",
                      "状态信息不只依赖颜色表达。",
                    ]
                  ).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h2>设计与代码链接</h2>
                <p>{isHistorical ? '下列源码与 Storybook 指向当前源码参考，不代表冻结版本的可执行实现；冻结身份以所选版本 manifest 为准。' : '源码、样式与 Storybook 记录用于查证组件实现。'}</p>
                {isHistorical && <p className="component-runtime-evidence">冻结 Runtime：<code>{bundle?.manifest.componentRuntimeVersion}</code> · 快照校验：<code>{release?.checksum ?? '该历史版本未记录'}</code></p>}
                <div className="component-links">
                  {storybookUrl && (
                    <a
                      href={storybookUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Storybook
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <code>
                    Source:{" "}
                    {asset?.bindings?.react?.sourcePath ??
                      `src/runtime/${selected.componentId}`}
                  </code>
                  {((referenceIndex as Record<string,{name:string;url:string}[]>)[selected.componentId] ?? libraryAdditionReferences(selected.componentId)).map(ref => <a key={ref.url} href={ref.url} target="_blank" rel="noreferrer">{ref.name}<ExternalLink size={14} /></a>)}
                  <code>Styles: {libraryAdditionStyles(libraryAddition(selected.componentId))}</code>
                </div>
              </section>
              <section>
                <h2>Changelog</h2>
                {asset?.lifecycle?.changelog?.length ? (
                  asset.lifecycle.changelog.map((entry) => (
                    <div key={entry.version}>
                      <strong>v{entry.version}</strong>
                      <ul>
                        {entry.changes.map((change) => (
                          <li key={change}>{change}</li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p>暂无独立组件变更记录。</p>
                )}
              </section>
            </details>

            <section className="component-diagnostics"><h2>诊断与来源证据</h2><details id="state-inspector" className="component-state-section developer-details"><summary>状态配方、诊断与来源</summary>
              <p className="component-maturity">{componentMaturity(selected.componentId).label} · {componentMaturity(selected.componentId).detail}</p><h2>状态与颜色变量</h2><p>{selected.componentId === "button" ? "颜色表与按钮使用同一份状态配方。" : "以下实测值来自真实 DOM；使用示例变体和实际交互检查状态。"} 实际状态以可操作示例及组件 API 为准。</p>
              <p>
                {selected.componentId === "button" ? "按钮配方可按状态查看；" : "切换上方示例变体，或直接操作组件；"}实测表会显示真实元素当前的颜色、尺寸与交互状态。
              </p>

              <LiveStyleInspector componentId={selected.componentId} ownerId="component-primary-preview" scopeLabel={`${isProjectScope?project.name:'公共基线'} / ${isHistorical?release?.version??'读取中':isProjectScope?'draft':'baseline'}`}/>
              {selected.componentId === "table" && <><h3>表格选中态配方</h3>
                <ComponentStateInspector componentName="表格" states={[]} activeState="selected" rows={stateTokenRows}/>
              </>}
              {selected.componentId === "button" && <><h3>按钮状态配方参考</h3>
              <ComponentStateInspector
                componentName={componentDisplayName(selected.componentId)}
                states={inspectableStates}
                activeState={inspectedState}
                onStateChange={state=>{setInspectedState(state);if(selected.componentId==='button'){setDisabled(state==='disabled');setButtonLoading(state==='loading')}else{const option=demoVariantOptions.find(item=>item.id===state) ?? (state==='error' ? demoVariantOptions.find(item=>item.id==='invalid') : undefined);if(option)setUrlValue('variant',option.id)}}}
                rows={stateTokenRows}
              /></>}
            </details></section>

            {canManage(user.role) && (
              <details id="management" className="management-details">
                <summary>管理信息</summary>
                <dl>
                  <dt>实现状态</dt>
                  <dd>{implementationLabels[selected.implementation]}</dd>
                  <dt>当前版本消费状态</dt>
                  <dd>
                    {isProjectScope
                      ? isDraft
                        ? "当前草稿可用"
                        : versionSupports
                          ? "冻结版已包含"
                          : "冻结版未包含"
                      : "公共基线不绑定版本"}
                  </dd>
                  <dt>内部组件 ID</dt>
                  <dd>
                    <code>{selected.componentId}</code>
                  </dd>
                  <dt>同步状态</dt>
                  <dd>{asset?.sync?.overall ?? "未记录"}</dd>
                </dl>
              </details>
            )}
            <section id="related">
              <h2>相关组件</h2>
              <div className="related-links">
                {related.map((item) => (
                  <Link
                    key={item.componentId}
                    to={componentHref(item.componentId)} state={location.state}
                  >
                    {componentDisplayName(item.componentId)}
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>


      {draftConfirmation && isHistorical && canConfigure && <runtime.DSDialog open onOpenChange={setDraftConfirmation} title="转到当前草稿配置" description={`当前查看 ${project.name} / ${requestedVersion}。配置只会修改当前草稿，不会改变这个冻结版本。`} footer={<><runtime.DSButton onClick={() => setDraftConfirmation(false)}>取消</runtime.DSButton><runtime.DSButton variant="primary" onClick={() => { const next = new URLSearchParams(params); next.set('version', DRAFT_VERSION); next.delete('component'); setDraftConfirmation(false); navigate(`/projects/${encodeURIComponent(project.id)}/foundations/theme?${next}`, { state: { componentSource: sourceLocation } }) }}>前往当前草稿</runtime.DSButton></>} />}
    </div>
  );
}

import { choiceAppearances, isChoiceId, readChoiceStyle } from '../design-system/choice-demo'
