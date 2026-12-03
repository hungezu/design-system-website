import { useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { DSAvatar } from '../Content'
import { DSButton } from '../Button'
import { useAICopy } from '../AI/shared'
import './DataDisplay.css'

export interface DSTimelineProps {
  label: string
  items: readonly { id: string; title: ReactNode; date?: string; dateTime?: string; description?: ReactNode; current?: boolean }[]
  emptyText?: string
}

export function DSTimeline({ label, items, emptyText = '暂无记录' }: DSTimelineProps) {
  if (!items.length) return <p className="owned-timeline__empty">{emptyText}</p>
  return <ol className="owned-timeline" aria-label={label}>
    {items.map(item => <li key={item.id} aria-current={item.current ? 'step' : undefined}>
      <strong>{item.title}</strong>
      {item.current && <small>当前</small>}
      {item.date && <time dateTime={item.dateTime}>{item.date}</time>}
      {item.description && <div>{item.description}</div>}
    </li>)}
  </ol>
}

export interface DSStatisticProps {
  label: string
  value: number | null
  locale?: string
  format?: Intl.NumberFormatOptions
  unit?: string
  loading?: boolean
}
export function DSStatistic({ label, value, locale = 'zh-CN', format, unit, loading }: DSStatisticProps) {
  const available = value !== null && Number.isFinite(value)
  return <dl className="owned-statistic" aria-busy={loading || undefined}>
    <dt>{label}</dt>
    <dd>{loading ? '加载中…' : available ? <>{new Intl.NumberFormat(locale, format).format(value)}{unit && <small>{unit}</small>}</> : '暂无数据'}</dd>
  </dl>
}

export interface DSAvatarGroupProps {
  label: string
  members: readonly { id: string; name: string; src?: string }[]
  max?: number
  size?: number
}
export function DSAvatarGroup({ label, members, max = 5, size }: DSAvatarGroupProps) {
  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const count = Number.isFinite(max) ? Math.max(1, Math.trunc(max)) : members.length
  const extra = members.slice(count)
  const avatarSize=typeof size==='number'&&Number.isFinite(size)&&size>0?size:32
  return <div className="owned-avatar-group" role="group" aria-label={label} style={{'--avatar-group-size':`${avatarSize}px`} as CSSProperties}>
    {!members.length && <span>暂无成员</span>}
    {!!members.length&&<div className="owned-avatar-group__cluster">
      {members.slice(0, count).map((member,index) => <span key={member.id} className="owned-avatar-group__item" style={{zIndex:count-index}}><DSAvatar name={member.name} src={member.src} size={avatarSize} /></span>)}
      {extra.length>0&&<DSButton className="owned-avatar-group__more" size="sm" aria-label={expanded ? '收起其余成员' : `查看其余 ${extra.length} 位成员`} aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded(!expanded)}>+{extra.length}</DSButton>}
    </div>}
    {extra.length>0&&<ul id={listId} hidden={!expanded}>{extra.map(member => <li key={member.id}>{member.name}</li>)}</ul>}
  </div>
}

export interface DSTypographyProps extends HTMLAttributes<HTMLElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span'
  tone?: 'primary' | 'secondary'
  ellipsis?: boolean
  copyText?: string
}
export function DSTypography({ as: Tag = 'p', tone = 'primary', ellipsis, copyText, children, className = '', ...props }: DSTypographyProps) {
  const { copy, feedback } = useAICopy()
  const text = <Tag {...props} className={`owned-typography ${className}`} data-tone={tone} data-ellipsis={ellipsis || undefined}>{children}</Tag>
  if (copyText === undefined) return text
  return <div className="owned-typography-copy">{text}<DSButton size="sm" onClick={() => copy(copyText)}>复制</DSButton><span role="status">{feedback}</span></div>
}

export interface DSQRCodeProps { value: string; label: string; size?: number; level?: 'L' | 'M' | 'Q' | 'H' }
// Version 40 capacities. qrcode.react picks a single mode for each input string.
const qrCapacity = {
  numeric: { L: 7089, M: 5596, Q: 3993, H: 3057 },
  alphanumeric: { L: 4296, M: 3391, Q: 2420, H: 1852 },
  byte: { L: 2953, M: 2331, Q: 1663, H: 1273 },
}
export function DSQRCode({ value, label, size = 144, level = 'M' }: DSQRCodeProps) {
  if (!value) return <span role="status">暂无二维码内容</span>
  if (/[\uD800-\uDFFF]/u.test(value)) return <span role="status">内容含无效字符，无法生成二维码</span>
  const mode = /^\d+$/.test(value) ? 'numeric' : /^[0-9A-Z $%*+.\/:\-]+$/.test(value) ? 'alphanumeric' : 'byte'
  const length = mode === 'byte' ? new TextEncoder().encode(value).length : value.length
  if (length > qrCapacity[mode][level]) return <span role="status">内容过长，无法生成二维码</span>
  return <QRCodeSVG className="owned-qr-code" role="img" aria-label={label} value={value} size={size} level={level} marginSize={4}
    fgColor="var(--qr-foreground)" bgColor="var(--qr-background)" />
}

export interface DSImageProps { src: string; alt: string; width?: number; height?: number; fit?: 'cover' | 'contain'; loading?: 'lazy' | 'eager' }
export function DSImage(props: DSImageProps) {
  return <ImageContent key={props.src} {...props} />
}
function ImageContent({ src, alt, width, height, fit = 'contain', loading = 'lazy' }: DSImageProps) {
  const [error, setError] = useState(false)
  if (!src || error) return alt ? <span className="owned-image-fallback" role="img" aria-label={alt} style={{ width, height }}>{alt} · 图片不可用</span> : null
  return <img className="owned-image" src={src} alt={alt} loading={loading} width={width} height={height}
    style={{ objectFit: fit }} onError={() => setError(true)} />
}

export interface DSWatermarkProps { text: string; children: ReactNode }
export function DSWatermark({ text, children }: DSWatermarkProps) {
  const id = useId().replace(/:/g, '')
  return <div className="owned-watermark">{children}{text && <svg aria-hidden="true" focusable="false" width="100%" height="100%">
    <defs><pattern id={id} width="180" height="92" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
      <text x="4" y="44" fill="currentColor">{text}</text>
    </pattern></defs><rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>}</div>
}

