import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Group, Separator, Toolbar } from 'react-aria-components'
import { DSButton } from '../Button'
import './TaskEditing.css'

export interface RichTextRun { text: string; bold?: boolean; italic?: boolean }
export interface RichTextBlock { type: 'paragraph' | 'heading' | 'bullet'; children: RichTextRun[] }
export type RichTextDocument = RichTextBlock[]
export interface DSRichTextEditorProps {
  label: string; value?: RichTextDocument; defaultValue?: RichTextDocument
  onChange?: (document: RichTextDocument) => void
  disabled?: boolean; readOnly?: boolean; invalid?: boolean; errorMessage?: string; description?: string
}
const blank = (): RichTextDocument => [{ type: 'paragraph', children: [{ text: '' }] }]
type MarkState = boolean | 'mixed'
type SelectionFormat = { bold: MarkState; italic: MarkState; block?: RichTextBlock['type'] | 'mixed' }
const emptyFormat: SelectionFormat = { bold: false, italic: false }
const signature = (value: RichTextDocument) => JSON.stringify(value.map(block => ({ type: block.type, children: block.children.filter(run => run.text.length).map(run => ({ text: run.text, bold: !!run.bold, italic: !!run.italic })) })))

/** No HTML import or HTML-string insertion. Data is a small typed document. */
function writeDocument(root: HTMLElement, value: RichTextDocument) {
  root.replaceChildren(...value.map(block => {
    const element = document.createElement(block.type === 'heading' ? 'h3' : block.type === 'bullet' ? 'ul' : 'p')
    const content = block.type === 'bullet' ? element.appendChild(document.createElement('li')) : element
    for (const run of block.children) {
      let node: Node = document.createTextNode(run.text)
      if (run.italic) { const em = document.createElement('em'); em.append(node); node = em }
      if (run.bold) { const strong = document.createElement('strong'); strong.append(node); node = strong }
      content.append(node)
    }
    if (!content.textContent) content.append(document.createElement('br'))
    return element
  }))
}
function readRuns(node: Node, marks: Omit<RichTextRun, 'text'> = {}): RichTextRun[] {
  if (node.nodeType === Node.TEXT_NODE) return [{ ...marks, text: node.textContent ?? '' }]
  if (!(node instanceof HTMLElement)) return []
  if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(node.tagName)) return []
  if (node.tagName === 'BR') return [{ ...marks, text: '\n' }]
  return [...node.childNodes].flatMap(child => readRuns(child, { ...marks, ...(['B', 'STRONG'].includes(node.tagName) ? { bold: true } : {}), ...(['I', 'EM'].includes(node.tagName) ? { italic: true } : {}) }))
}
function readDocument(root: HTMLElement): RichTextDocument {
  const result: RichTextDocument = []
  for (const child of root.childNodes) {
    if (child instanceof HTMLElement && ['UL', 'OL'].includes(child.tagName)) {
      for (const li of child.children) result.push({ type: 'bullet', children: readRuns(li) })
    } else result.push({ type: child instanceof HTMLElement && /^H[1-6]$/.test(child.tagName) ? 'heading' : 'paragraph', children: readRuns(child) })
  }
  return result.length ? result.map(block => ({ ...block, children: block.children.filter(run => run.text.length > 0) })) : blank()
}
function contentLength(node: Node): number {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.length ?? 0
  if (node instanceof HTMLElement && node.tagName === 'BR') return 1
  return [...node.childNodes].reduce((sum, child) => sum + contentLength(child), 0)
}
function selectOffsets(root: HTMLElement, start: number, end: number) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  const point = (offset: number): [Node, number] => {
    walker.currentNode = root; let node: Node | null
    while ((node = walker.nextNode())) {
      if (node.nodeType !== Node.TEXT_NODE && !(node instanceof HTMLElement && node.tagName === 'BR')) continue
      const length = node.nodeType === Node.TEXT_NODE ? node.textContent?.length ?? 0 : 1
      if (offset <= length) return node.nodeType === Node.TEXT_NODE ? [node, offset] : [node.parentNode!, [...node.parentNode!.childNodes].indexOf(node as ChildNode) + (offset ? 1 : 0)]
      offset -= length
    }
    return [root, root.childNodes.length]
  }
  const range = document.createRange(); range.setStart(...point(start)); range.setEnd(...point(end))
  const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range)
  return range
}
export function DSRichTextEditor({ label, value, defaultValue, onChange, disabled, readOnly, invalid, errorMessage, description }: DSRichTextEditorProps) {
  const id = useId(), editor = useRef<HTMLDivElement>(null), selection = useRef<Range | null>(null)
  const [internal, setInternal] = useState<RichTextDocument>(defaultValue ?? blank())
  const current = value ?? internal
  const [history, setHistory] = useState<RichTextDocument[]>([]), [future, setFuture] = useState<RichTextDocument[]>([])
  const [selectionFormat, setSelectionFormat] = useState<SelectionFormat>(emptyFormat)
  const previous = useRef(current), composing = useRef(false)
  const changed = (next: RichTextDocument, record = true) => {
    if (signature(next) === signature(previous.current)) return
    const before = previous.current
    if (record) { setHistory(items => [...items.slice(-49), before]); setFuture([]) }
    previous.current = next; setInternal(next); onChange?.(next)
  }
  useLayoutEffect(() => {
    if (editor.current && signature(readDocument(editor.current)) !== signature(current)) {
      writeDocument(editor.current, current)
      selection.current = null
      setSelectionFormat(previous => previous.bold === false && previous.italic === false && !previous.block ? previous : emptyFormat)
    }
    previous.current = current
  })
  const captureSelection = () => {
    const range = window.getSelection()?.rangeCount ? window.getSelection()!.getRangeAt(0) : null
    const root = editor.current
    if (!range || !root?.contains(range.commonAncestorContainer)) return
    selection.current = range.cloneRange()
    const nodes: Node[] = []
    if (range.collapsed) nodes.push(range.startContainer)
    else {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node: Node | null
      while ((node = walker.nextNode())) {
        if (!node.textContent?.length || !range.intersectsNode(node)) continue
        if (node === range.startContainer && range.startOffset === node.textContent.length) continue
        if (node === range.endContainer && range.endOffset === 0) continue
        nodes.push(node)
      }
    }
    const elements = nodes.map(node => node instanceof HTMLElement ? node : node.parentElement).filter((node): node is HTMLElement => !!node)
    const mark = (selector: string): MarkState => {
      const values = elements.map(element => { const ancestor = element.closest(selector); return !!ancestor && root.contains(ancestor) })
      return values.length && values.every(Boolean) ? true : values.some(Boolean) ? 'mixed' : false
    }
    const blocks = elements.map(element => {
      const ancestor = element.closest('p,h1,h2,h3,h4,h5,h6,li')
      return ancestor && root.contains(ancestor) ? ancestor.tagName === 'LI' ? 'bullet' : /^H[1-6]$/.test(ancestor.tagName) ? 'heading' : 'paragraph' : undefined
    })
    const next: SelectionFormat = { bold: mark('strong,b'), italic: mark('em,i'), block: blocks.every(item => item === blocks[0]) ? blocks[0] : 'mixed' }
    setSelectionFormat(previous => previous.bold === next.bold && previous.italic === next.italic && previous.block === next.block ? previous : next)
  }
  useEffect(() => {
    document.addEventListener('selectionchange', captureSelection)
    return () => document.removeEventListener('selectionchange', captureSelection)
  }, [])
  const focusEnd = () => {
    if (!editor.current) return
    editor.current.focus(); const range = document.createRange(); range.selectNodeContents(editor.current); range.collapse(false)
    const selected = window.getSelection(); selected?.removeAllRanges(); selected?.addRange(range); selection.current = range; captureSelection()
  }
  const restore = () => {
    const root = editor.current
    if (!root) return null
    root.focus()
    if (selection.current && root.contains(selection.current.commonAncestorContainer)) { const selected = window.getSelection(); selected?.removeAllRanges(); selected?.addRange(selection.current) }
    else focusEnd()
    return window.getSelection()?.getRangeAt(0) ?? null
  }
  const format = (mark: 'bold' | 'italic' | 'paragraph' | 'heading' | 'bullet') => {
    if (disabled || readOnly || !editor.current) return
    const range = restore(); if (!range) return
    if (mark === 'bold' || mark === 'italic') {
      if (range.collapsed) return
      const prefix = document.createRange(); prefix.selectNodeContents(editor.current); prefix.setEnd(range.startContainer, range.startOffset)
      const from = contentLength(prefix.cloneContents()), to = from + contentLength(range.cloneContents())
      const data = readDocument(editor.current)
      let offset = 0
      const selected: RichTextRun[] = []
      for (const block of data) for (const run of block.children) { const finish = offset + run.text.length; if (finish > from && offset < to) selected.push(run); offset = finish }
      const enabled = !selected.length || !selected.every(run => run[mark])
      offset = 0
      const next = data.map(block => ({ ...block, children: block.children.flatMap(run => {
        const begin = offset, finish = begin + run.text.length; offset = finish
        const left = Math.max(0, from - begin), right = Math.min(run.text.length, to - begin)
        if (right <= left) return [run]
        return [{ ...run, text: run.text.slice(0, left) }, { ...run, [mark]: enabled || undefined, text: run.text.slice(left, right) }, { ...run, text: run.text.slice(right) }].filter(part => part.text.length)
      }) }))
      writeDocument(editor.current, next); selection.current = selectOffsets(editor.current, from, to); captureSelection(); changed(next); return
    } else {
      let node = range.startContainer instanceof HTMLElement ? range.startContainer : range.startContainer.parentElement
      while (node && node !== editor.current && node.parentElement && node.parentElement !== editor.current) node = node.parentElement
      if (node === editor.current) {
        const block = document.createElement(mark === 'heading' ? 'h3' : mark === 'bullet' ? 'ul' : 'p')
        const content = mark === 'bullet' ? block.appendChild(document.createElement('li')) : block
        content.append(...editor.current.childNodes); if (!content.childNodes.length) content.append(document.createElement('br'))
        editor.current.replaceChildren(block); range.selectNodeContents(content); range.collapse(false)
      } else if (node) {
        const block = document.createElement(mark === 'heading' ? 'h3' : mark === 'bullet' ? 'ul' : 'p')
        const content = mark === 'bullet' ? block.appendChild(document.createElement('li')) : block
        const children = node.tagName === 'UL' || node.tagName === 'OL' ? [...node.querySelectorAll('li')].flatMap(li => [...li.childNodes]) : [...node.childNodes]
        content.append(...children); node.replaceWith(block); range.selectNodeContents(content); range.collapse(false)
      }
    }
    window.getSelection()?.removeAllRanges(); window.getSelection()?.addRange(range); captureSelection(); changed(readDocument(editor.current))
  }
  const travel = (redo: boolean) => {
    const list = redo ? future : history, next = list.at(-1); if (!next || !editor.current) return
    const before = previous.current
    if (redo) { setFuture(list.slice(0, -1)); setHistory(items => [...items, before]) }
    else { setHistory(list.slice(0, -1)); setFuture(items => [...items, before]) }
    writeDocument(editor.current, next); changed(next, false); focusEnd()
  }
  return <div className="owned-rich-editor" data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
    <span id={id + '-label'}>{label}</span>
    {!readOnly && <Toolbar className="owned-rich-editor__toolbar" aria-label={`${label}格式`} onMouseDown={captureSelection}>
      <Group className="owned-rich-editor__tools" aria-label="文字格式">
        {([['bold', '加粗'], ['italic', '斜体']] as const).map(([mark, text]) => <DSButton key={mark} variant="tertiary" size="sm" aria-pressed={selectionFormat[mark]} disabled={disabled} onClick={() => format(mark)}>{text}</DSButton>)}
      </Group>
      <Separator className="owned-rich-editor__separator" orientation="vertical" />
      <Group className="owned-rich-editor__tools" aria-label="段落格式">
        {([['paragraph', '正文'], ['heading', '小标题'], ['bullet', '项目符号']] as const).map(([mark, text]) => <DSButton key={mark} variant="tertiary" size="sm" aria-pressed={selectionFormat.block === mark} disabled={disabled} onClick={() => format(mark)}>{text}</DSButton>)}
      </Group>
      <Separator className="owned-rich-editor__separator" orientation="vertical" />
      <Group className="owned-rich-editor__tools" aria-label="历史记录">
        <DSButton variant="tertiary" size="sm" disabled={disabled || !history.length} onClick={() => travel(false)}>撤销</DSButton>
        <DSButton variant="tertiary" size="sm" disabled={disabled || !future.length} onClick={() => travel(true)}>重做</DSButton>
      </Group>
    </Toolbar>}
    <div ref={editor} className="owned-rich-editor__surface" role="textbox" aria-multiline="true" aria-labelledby={id + '-label'} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined} aria-invalid={invalid || undefined}
      aria-describedby={[description && id + '-description', invalid && errorMessage && id + '-error'].filter(Boolean).join(' ') || undefined}
      tabIndex={disabled ? -1 : 0} contentEditable={!disabled && !readOnly} suppressContentEditableWarning
      onCompositionStart={() => { composing.current = true }} onCompositionEnd={() => { composing.current = false; if (editor.current) changed(readDocument(editor.current)) }}
      onInput={() => { if (!composing.current && editor.current) { changed(readDocument(editor.current)); captureSelection() } }} onKeyUp={captureSelection} onMouseUp={captureSelection} onFocus={captureSelection}
      onKeyDown={event => {
        if (disabled || readOnly || event.nativeEvent.isComposing || !(event.ctrlKey || event.metaKey)) return
        const key = event.key.toLowerCase()
        if (['b', 'i', 'z', 'y'].includes(key)) { event.preventDefault(); captureSelection(); if (key === 'b' || key === 'i') format(key === 'b' ? 'bold' : 'italic'); else travel(key === 'y' || event.shiftKey) }
      }}
      onPaste={event => {
        if (disabled || readOnly) return
        event.preventDefault(); const text = event.clipboardData.getData('text/plain'); const range = restore(); if (!range || !editor.current) return
        range.deleteContents(); const node = document.createTextNode(text); range.insertNode(node); range.setStartAfter(node); range.collapse(true); selection.current = range; window.getSelection()?.removeAllRanges(); window.getSelection()?.addRange(range); changed(readDocument(editor.current))
      }} onDrop={event => event.preventDefault()} />
    {description && <p className="owned-editing-hint" id={id + '-description'}>{description}</p>}
    {invalid && errorMessage && <p className="owned-rich-editor__error" id={id + '-error'}>{errorMessage}</p>}
  </div>
}
