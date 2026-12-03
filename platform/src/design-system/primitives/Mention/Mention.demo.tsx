import { useEffect, useState } from 'react'
import { DSMention, type DSMentionQuery } from './index'

const people = [
  { id: 'design', label: '设计团队' },
  { id: 'product', label: '产品团队' },
  { id: 'archive', label: '归档账号', disabled: true },
]
const resources = [{ id: 'approval', label: '审批流程' }, { id: 'project', label: '项目报告' }]

export function MentionDemo({ variant = 'default', disabled = false }: { variant?: string; disabled?: boolean }) {
  const [query, setQuery] = useState<DSMentionQuery | null>(null)
  const [matches, setMatches] = useState(people)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    if (variant !== 'async' || !query) { setPending(false); return }
    setPending(true)
    const timer = setTimeout(() => {
      setMatches(people.filter(person => [person.label, person.id].some(word => word.includes(query.query))))
      setPending(false)
    }, 250)
    return () => clearTimeout(timer)
  }, [query, variant])
  const options = variant === 'empty' ? [] : variant === 'async' ? matches : query?.trigger === '#' ? resources : people
  return <DSMention key={variant} label="提及对象" options={options} triggers={variant === 'triggers' ? ['@', '#'] : undefined}
    defaultValue={variant === 'prefilled' || variant === 'readonly' || variant === 'disabled' ? '请@设计团队 复核。' : ['empty','error','loading'].includes(variant) ? '@' : ''}
    placeholder={variant === 'triggers' ? '输入 @ 提及团队或 # 查找资料' : '输入 @ 查找团队'} onQueryChange={setQuery}
    loading={pending || variant === 'loading'} loadError={variant === 'error' ? '候选加载失败' : undefined}
    filterOptions={variant !== 'async'} disabled={disabled || variant === 'disabled'} readOnly={variant === 'readonly'} />
}
