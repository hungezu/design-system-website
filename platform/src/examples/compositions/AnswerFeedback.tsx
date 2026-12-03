import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { DSButton, DSRate, DSStack, DSTokenInspector, DSTypography } from '../../runtime'

const answer = '正文优先使用 text-primary。项目有覆盖时，在当前项目的主题作用域内读取实际值。'
export default function AnswerFeedback() {
  const [score,setScore] = useState(0)
  const [sent,setSent] = useState(false)
  const [secondary,setSecondary] = useState(false)
  const [resolved,setResolved] = useState('')
  const sample = useRef<HTMLDivElement>(null)
  const value = secondary ? 'var(--text-secondary)' : 'var(--text-primary)'
  useLayoutEffect(() => {
    if (sample.current) setResolved(getComputedStyle(sample.current).color)
  }, [secondary])
  return <DSStack><DSTypography as="p" copyText={answer}>{answer}</DSTypography>
    <div ref={sample} style={{'--answer-text':value, color:'var(--answer-text)'} as CSSProperties}>回复文字预览</div>
    <DSTokenInspector label="回复文字颜色" token="--answer-text" value={value} resolvedValue={resolved} source="本例引用的主题变量" />
    <div><DSButton size="sm" onClick={()=>setSecondary(!secondary)}>{secondary ? '使用正文颜色' : '使用次要文字色'}</DSButton></div>
    <DSRate label="回答的有用程度" value={score} onChange={setScore} readOnly={sent} />
    <div><DSButton disabled={!score} onClick={()=>setSent(!sent)}>{sent ? '修改评分' : '提交评分'}</DSButton></div>
    <span role="status">{sent ? '已记录本次评分，' + score + ' 分。' : ''}</span>
  </DSStack>
}
