import { useState } from 'react'
import { DSButton } from '../runtime'
import type { ProjectThemeSettings } from '../services/project-theme'
import { changeSizing, enableSizing, resolvedSizing, sizingDefaults, sizingParameters, type SizingId, type ThemeSizing } from '../services/theme-sizing'

export function ThemeNumberInput({ field, label, value, raw, min, max, error, disabled, onChange }: {
 field:string;label:string;value:number;raw?:string;min:number;max:number;error?:string;disabled?:boolean;onChange:(raw:string)=>void
}) {
 const id=`theme-field-${field.replaceAll('.','-')}`
 return <label className="theme-number-field" htmlFor={id}><span>{label}</span><span className="sizing-input"><input id={id} data-theme-field={field} role="spinbutton" inputMode="decimal" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Number.isFinite(value)?value:undefined} aria-invalid={Boolean(error)} aria-describedby={`${id}-help${error?` ${id}-error`:''}`} value={raw??(Number.isFinite(value)?String(value):'')} disabled={disabled} onChange={event=>onChange(event.target.value)} onKeyDown={event=>{if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();onChange(String(Math.max(min,Math.min(max,(Number.isFinite(value)?value:min)+(event.key==='ArrowUp'?1:-1)))));}}}/><span>px</span></span><small id={`${id}-help`}>{min}–{max}px，整数</small>{error&&<span className="theme-field-error" id={`${id}-error`}>{error}</span>}</label>
}

export function ThemeSizingEditor({theme,onChange,disabled=false,baseValues,errors={},rawValues={},onRawChange}:{
 theme:ProjectThemeSettings;onChange:(value:ThemeSizing)=>void;disabled?:boolean;baseValues?:Record<string,string>;errors?:Record<string,string>;rawValues?:Record<string,string>;onRawChange?:(id:SizingId,raw:string)=>void
}) {
 const [onlyOverrides,setOnlyOverrides]=useState(false)
 const [migrationError,setMigrationError]=useState('')
 const base=sizingDefaults(theme.density),values=resolvedSizing(theme)
 if(!theme.sizing)return <section className="theme-sizing"><h3>分层尺寸与边距</h3><p>启用后保留当前实际的 13 项尺寸。与密度推荐值不同的原有设置会保留为覆盖值。</p><DSButton variant="secondary" disabled={disabled} onClick={()=>{try{onChange(enableSizing(theme,baseValues));setMigrationError('')}catch(error){setMigrationError(error instanceof Error?error.message:'无法保留当前尺寸，未更改原有配置。')}}}>启用分层调节</DSButton>{migrationError&&<p role="alert" className="theme-field-error">{migrationError}</p>}</section>
 return <section className="theme-sizing"><h3>分层尺寸与边距</h3><p>13 项参数按实际用途生效。跟随项随信息密度更新；单独调节后保持覆盖。</p><label className="sizing-filter"><input type="checkbox" checked={onlyOverrides} onChange={event=>setOnlyOverrides(event.target.checked)}/>仅看单项覆盖</label>
 {['控件尺寸','控件内边距','浮层与间距'].map(group=><details key={group} open={group==='控件尺寸'} className="sizing-group"><summary>{group}</summary>{sizingParameters.filter(parameter=>parameter.group===group&&(!onlyOverrides||Object.hasOwn(theme.sizing!.overrides,parameter.id)||errors[`sizing.${parameter.id}`])).map(parameter=>{
 const overridden=Object.hasOwn(theme.sizing!.overrides,parameter.id),value=values[parameter.id]
 return <div className="sizing-parameter" key={parameter.id}>
 <ThemeNumberInput field={`sizing.${parameter.id}`} label={parameter.label} value={value} raw={rawValues[`sizing.${parameter.id}`]} min={parameter.min} max={parameter.max} disabled={disabled} error={errors[`sizing.${parameter.id}`]} onChange={raw=>onRawChange?onRawChange(parameter.id,raw):onChange(changeSizing(theme,parameter.id,raw.trim()===''?NaN:Number(raw)))}/>
 <small className="theme-source-label">{overridden?'单项覆盖':'跟随密度'} · 推荐 {base[parameter.id]}px</small><p>{parameter.targets}</p><details><summary>变量映射</summary><code>--{parameter.token}</code></details>{overridden&&<DSButton size="sm" variant="tertiary" disabled={disabled} onClick={()=>onChange(changeSizing(theme,parameter.id,undefined))}>恢复跟随：{parameter.label}</DSButton>}</div>
 })}</details>)}
 {onlyOverrides&&!Object.keys(theme.sizing.overrides).length&&<p>所有参数都在跟随当前密度。</p>}
 </section>
}
