import {
  ChevronDown,
  Search,
  Settings,
  UserRound,
} from "lucide-react";
import { type FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import {
  roleLabels,
  useAccess,
} from "../app/access-context";
import { useProject } from "../app/project-context";
import { ProjectSwitcher } from "./ProjectSwitcher";
import { BrandMark } from "./BrandMark";
import { AppSelect } from "./AppSelect";
import { DSButton } from "../design-system/primitives/Button";
import { DSIconAction } from "../design-system/primitives/IconAction";
import { DRAFT_VERSION, isDraftVersion } from "../services/release-catalog";
import { isStaticDemo } from "../services/environment";
import { quickStartDestination } from "../services/task-start";
import { clearSearchReturn, visitSearchEntry } from '../services/search-return';
import { visitFoundationEntry } from '../services/foundation-return';
import {visitComponentDirectoryEntry} from '../services/component-directory-return';
import { NavigationDisclosure } from './WorkbenchNavigation';
import { resourceDestination, resourceScope, navigationResourceTypes, resourceNavigationCurrent, requestedVersionState } from '../services/workbench-navigation';
import { projectRoleLabels } from '../services/access-types';
import './WorkbenchNavigation.css';
import '../pages/ExperienceA1.css';
import '../styles/project-workspace.css';
import '../styles/project-density.css';
import '../styles/project-alignment.css';
import '../styles/site-page-hierarchy.css';
import {usePageIdentity} from './usePageIdentity';
import '../styles/site-workspace-navigation.css';
import '../styles/platform-material.css';

export const publicNavigation = [
  { to: "/", label: "工作台", end: true },
  { to: "/assets", label: "公共资源" },
  { to: "/projects", label: "项目" },
];

function mayLeaveCurrentTask(message: string) {
  return !document.querySelector('[data-theme-unsaved="true"], [data-layout-unsaved="true"], .resource-workflow[data-unsaved="true"], [data-release-unsaved="true"], [data-members-unsaved="true"]') || window.confirm(message);
}

export function AppLayout() {
  const { project, release, releases, releaseLoading, releaseError, setReleaseVersion } = useProject();
  const { user, logout, visibleProjectIds, projectRole, projectReadState = 'ready' } = useAccess();
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const accountRef = useRef<HTMLDivElement>(null);
  const accountTrigger = useRef<HTMLButtonElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navigationEntry = useRef({ account: user.id, ...location, action: navigationType });
  navigationEntry.current = { account: user.id, ...location, action: navigationType };
  const projectMatch = location.pathname.match(/^\/projects\/([^/]+)/);
  const projectRouteId = projectMatch?.[1];
  const projectSuffix = projectRouteId
    ? location.pathname.slice(`/projects/${projectRouteId}`.length)
    : "";
  const isMemberManagement = projectSuffix === '/members';
  const requestedVersion = new URLSearchParams(location.search).get("version");
  const versionState = requestedVersionState(requestedVersion, releases, releaseLoading, releaseError);
  const role = projectRouteId ? projectRole(projectRouteId) : undefined;
  const projectScopeKnown = projectRouteId === project.id && visibleProjectIds.includes(project.id);
  usePageIdentity(shellRef,location.key+(location.search??''),projectReadState==='ready'&&projectScopeKnown&&role?`${project.name} / ${requestedVersion&&requestedVersion!=='draft'?'v'+requestedVersion:'草稿'}`:undefined);
  const roleLabel = projectReadState === 'loading' ? '权限读取中' : projectReadState === 'error' ? '权限读取失败' : projectScopeKnown && role ? projectRoleLabels[role] : '项目范围待核对';
  const navigationContext = `${user.id}/${location.key}/${location.pathname}/${location.search}/${role ?? ''}/${projectReadState}`;
  const currentResource = resourceScope(location.pathname);
  const projectVersionSearch = requestedVersion ? `?version=${encodeURIComponent(requestedVersion)}` : "";
  const helpProjectId = projectRouteId ?? new URLSearchParams(location.search).get('project');
  const helpDestination = quickStartDestination(helpProjectId, requestedVersion ?? DRAFT_VERSION, 'start', undefined, new URLSearchParams(location.search).get('q'));
  const projectNavigation = projectRouteId
    ? [
        { to: `/projects/${projectRouteId}${projectVersionSearch}`, label: "概览", end: true },
        { to: `/projects/${projectRouteId}/${role !== 'editor' && role !== 'project-admin' || isStaticDemo ? 'foundations' : 'foundations/theme'}${projectVersionSearch}`, label: role !== 'editor' && role !== 'project-admin' || isStaticDemo ? '主题查阅' : '主题配置', end: role !== 'editor' && role !== 'project-admin' || isStaticDemo },
        { to: 'resources', label: '项目资源' },
        ...(!isStaticDemo ? [{ to: `/projects/${projectRouteId}/releases${projectVersionSearch}`, label: "版本与交付" }] : []),
        ...(projectRole(projectRouteId) === 'project-admin' ? [{ to: `/projects/${projectRouteId}/members`, label: '成员与权限' }] : []),
      ]
    : [];

  useLayoutEffect(() => {
    const shell = shellRef.current, header = headerRef.current;
    if (!shell || !header) return;
    let active = true;
    const measure = () => {
      if (!active) return;
      const rect = header.getBoundingClientRect();
      if (!Number.isFinite(rect.height) || rect.height <= 0 || !Number.isFinite(rect.bottom) || rect.bottom <= 0) return;
      const height = Math.ceil(rect.bottom + 16);
      if (Number.isFinite(height) && height > 0)
        shell.style.setProperty('--project-sticky-height', `${height}px`);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(header);
    window.addEventListener('resize', measure);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      shell.style.removeProperty('--project-sticky-height');
    };
  }, [projectRouteId]);

  useEffect(() => {
    setAccountOpen(false);
    const returningSearch = visitSearchEntry(navigationEntry.current, navigationEntry.current.action);
    const returningFoundation = visitFoundationEntry(navigationEntry.current, navigationEntry.current.action);
    const returningComponent = visitComponentDirectoryEntry(navigationEntry.current, navigationEntry.current.action);
    if (returningSearch || returningFoundation || returningComponent) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    const focusAtNavigation = document.activeElement;
    const frame = requestAnimationFrame(() => {
      // Do not steal focus if the user has already started the next interaction.
      if (document.activeElement !== focusAtNavigation && document.activeElement !== document.body) return;
      document.querySelector<HTMLElement>('[data-a1-title]')?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const frame = requestAnimationFrame(() => accountRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
    return () => cancelAnimationFrame(frame);
  }, [accountOpen]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node))
        setAccountOpen(false);
    };
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", shortcut);
    };
  }, []);

  const closeSearch = () => {
    setSearchOpen(false);
    requestAnimationFrame(() => headerRef.current?.querySelector<HTMLButtonElement>('[aria-label="打开全站搜索"]')?.focus());
  };
  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!mayLeaveCurrentTask('当前编辑尚未保存，确定离开并开始搜索吗？')) return;
    const value = query.trim();
    const sameSearch = location.pathname === '/search';
    const next = new URLSearchParams(sameSearch ? location.search : '')
    if (value) next.set('q', value)
    else next.delete('q')
    if (projectRouteId) {
      next.set('space', 'project')
      next.set('project', projectRouteId)
      next.set('version', requestedVersion ?? DRAFT_VERSION)
    }
    clearSearchReturn();
    navigate({ pathname: '/search', search: next.size ? '?' + next : '', hash: sameSearch ? location.hash : '' }, { state: sameSearch ? location.state : undefined });
    setSearchOpen(false);
  };

  const changeProjectRoute = (nextProjectId: string) => {
    if (!mayLeaveCurrentTask('当前编辑尚未保存，确定切换项目吗？')) return;
    const target = nextProjectId;
    if (!visibleProjectIds.includes(target)) return;
    navigate(`/projects/${target}${projectSuffix}`);
  };

  const changeVersion = (version: string) => {
    if (!mayLeaveCurrentTask('当前编辑尚未保存，确定切换版本吗？')) return;
    const next = new URLSearchParams(location.search);
    next.set("version", version);
    if (version !== DRAFT_VERSION) setReleaseVersion(version);
    navigate({ pathname: location.pathname, search: `?${next.toString()}`, hash: location.hash }, { replace: true, state: location.state });
  };


  useEffect(() => {
    if (
      isMemberManagement || projectSuffix === '/workbench' ||
      !projectRouteId ||
      !visibleProjectIds.includes(projectRouteId) ||
      projectRouteId !== project.id
    )
      return;
    const requested = new URLSearchParams(location.search).get("version");
    if (isDraftVersion(requested)) return;
    const validRequested =
      requested && releases.some((item) => item.version === requested);
    if (validRequested && requested !== release?.version)
      setReleaseVersion(requested);
    if (!requested) {
      const next = new URLSearchParams(location.search);
      next.set("version", DRAFT_VERSION);
      navigate({ pathname: location.pathname, search: `?${next.toString()}`, hash: location.hash }, { replace: true, state: location.state });
    }
  }, [
    isMemberManagement,
    location.pathname,
    location.search,
    location.hash,
    location.state,
    navigate,
    project.id,
    projectRouteId,
    release,
    release?.version,
    releases,
    setReleaseVersion,
    visibleProjectIds,
  ]);

  return (
    <div ref={shellRef} data-page-role={location.pathname==='/'?'landing':'work'} className={`app-shell app-shell--navigation workspace-ui-v2 site-upgrade-candidate${projectRouteId ? " app-shell--project" : ""}`}>
      <header ref={headerRef} className="global-header">
        <div className="global-header__primary">
          <Link
            className="global-brand"
            to="/"
            aria-label="设计规范管理平台首页"
          >
            <BrandMark />
            <span>
              <strong>设计规范管理平台</strong>
            </span>
          </Link>
          <nav className="global-nav" aria-label="一级导航">
            {publicNavigation.map(({ to, label, end }) => to === '/assets' ? <span key={to} className="public-resource-nav" role="group" aria-label="公共资源">{navigationResourceTypes.map(item => { const current = Boolean(currentResource && !currentResource.projectId && resourceNavigationCurrent(currentResource.type, item.id)); return <Link key={item.id} to={resourceDestination(item.id, null, location.search)} state={location.state} className="app-nav-link" aria-current={current ? 'page' : undefined}>{item.label}</Link> })}</span> : <NavLink key={to} to={to} end={end} state={location.state} className="app-nav-link"><span>{label}</span></NavLink>)}
          </nav>
          <div className="global-actions">
            <NavigationDisclosure label="帮助" contextKey={navigationContext} items={[{ id: 'guide', label: '快速开始', to: helpDestination, state: location.state }, { id: 'announcements', label: '公告', to: helpProjectId ? `/announcements?project=${encodeURIComponent(helpProjectId)}&version=${encodeURIComponent(requestedVersion ?? DRAFT_VERSION)}` : '/announcements', state: location.state }]} />
            {searchOpen ? (
              <form className="global-search" role="search" aria-label="全站搜索" onSubmit={submitSearch}>
                <button type="submit" aria-label="搜索组件或场景方案"><Search size={15} aria-hidden="true" /></button>
                <input
                  autoFocus
                  aria-label="全站搜索"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      closeSearch();
                    }
                  }}
                  placeholder="搜索组件或场景方案"
                />
                <DSIconAction
                  semantic="close"
                  compact
                  aria-label="关闭全站搜索"
                  onPress={closeSearch}
                />
              </form>
            ) : (
              <DSButton variant="secondary" icon={<Search size={18} />} onClick={() => setSearchOpen(true)} aria-label="打开全站搜索" title="打开全站搜索 (Ctrl+K)" />
            )}
            {!isStaticDemo && <div className="account-menu" ref={accountRef}>
              <button
                ref={accountTrigger}
                className="account-trigger"
                aria-label={`${user.name}，账号菜单`}
                onClick={() => setAccountOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); setAccountOpen(true); } }}
              >
                <UserRound size={17} aria-hidden="true" />
                <span>{user.name}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {accountOpen && (
                <div className="account-popover" role="menu" aria-label="账号菜单" onKeyDown={event => {
                  const items = Array.from(accountRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
                  const index = items.indexOf(document.activeElement as HTMLElement);
                  if (event.key === 'Escape') { event.preventDefault(); setAccountOpen(false); accountTrigger.current?.focus(); }
                  else if (event.key === 'Tab') setAccountOpen(false);
                  else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                    event.preventDefault();
                    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
                    items[next]?.focus();
                  }
                }}>
                  <div className="account-popover__content"><div className="account-popover__identity">
                    <strong>{user.name}</strong>
                    <span>{user.platformRole === 'admin' ? '平台管理员' : projectRouteId ? `当前项目权限：${roleLabels[user.role]}` : '项目成员 · 权限按项目分配'}</span>
                  </div>
                  {projectRouteId && !isStaticDemo && <Link role="menuitem" to={`/projects/${projectRouteId}/releases${projectVersionSearch}#workspace-transfer`} state={location.state}>跨项目工作区工具</Link>}
                  {user.platformRole === "admin" && (
                    <Link role="menuitem" to="/users">
                      <Settings size={15} />
                      平台管理
                    </Link>
                  )}
                  <button className="text-action" role="menuitem" onClick={() => {
                    if (!mayLeaveCurrentTask('当前编辑尚未保存，确定退出登录吗？')) return;
                    void logout().catch(error => window.alert(error instanceof Error ? error.message : '退出失败，请重试。'));
                  }}>退出登录</button>
                </div></div>
              )}
            </div>}
          </div>
        </div>
        {projectRouteId && (
          <div className="global-header__context" aria-label="项目空间导航">
            <div className="project-scope-group">
            <ProjectSwitcher requestedProjectId={projectRouteId} onProjectChange={changeProjectRoute} />
            {!isStaticDemo && !isMemberManagement && <label className="version-switcher">
              <span>版本</span>
              <AppSelect
                aria-label="切换当前版本"
                value={versionState.value}
                onChange={(event) => changeVersion(event.target.value)}
              >
                <option value={DRAFT_VERSION}>当前草稿</option>
                {versionState.kind !== 'draft' && versionState.kind !== 'confirmed' && <option value={versionState.value} disabled>{versionState.label}</option>}
                {releases.filter(item => item.version !== versionState.value || versionState.kind === 'confirmed').map((item) => (
                  <option key={item.version} value={item.version}>
                    {`v${item.version}`}
                  </option>
                ))}
              </AppSelect>
            </label>}
            <span className="workbench-project-role">{roleLabel}</span>
            </div>
          </div>
        )}
      {projectRouteId && <div className="project-task-navigation">
        <nav className="project-nav" aria-label="项目导航">
          {projectNavigation.map(item => item.to === 'resources' ? <NavigationDisclosure key={item.to} label="项目资源" contextKey={navigationContext} active={Boolean(currentResource?.projectId) && !(role === 'viewer' && projectSuffix === '/foundations')} items={navigationResourceTypes.map(resource => ({ id: resource.id, label: resource.label, to: resourceDestination(resource.id, projectRouteId, location.search), state: location.state, current: Boolean(currentResource && resourceNavigationCurrent(currentResource.type, resource.id)) }))} /> : <NavLink key={item.to} to={item.to} end={item.end} state={location.state} className="app-nav-link">{item.label}</NavLink>)}
        </nav>
      </div>}
      </header>
      <div className="workspace-composition">
      <main className="content">
        {/* Keep the shell mounted, but reset route-local state when the path changes. */}
        <Outlet key={location.pathname} />
      </main>
      </div>
    </div>
  );
}
