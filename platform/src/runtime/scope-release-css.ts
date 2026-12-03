/** End of a comment, quoted string or escape; null means ordinary CSS syntax. */
function opaqueEnd(css: string, index: number): number | null {
  if (css.startsWith('/*', index)) {
    const end = css.indexOf('*/', index + 2)
    return end < 0 ? css.length : end + 2
  }
  const quote = css[index]
  if (quote === '\\') return Math.min(css.length, index + 2)
  if (quote !== '"' && quote !== "'") return null
  for (let i = index + 1; i < css.length; i++) {
    if (css[i] === '\\') i++
    else if (css[i] === quote) return i + 1
  }
  return css.length
}

/** Find a rule delimiter without treating quoted URLs/attribute values as syntax. */
function ruleBoundary(css: string, start: number): number {
  let parentheses = 0, brackets = 0
  for (let i = start; i < css.length; i++) {
    const opaque = opaqueEnd(css, i)
    if (opaque !== null) { i = opaque - 1; continue }
    if (css[i] === '(') parentheses++
    else if (css[i] === ')') parentheses--
    else if (css[i] === '[') brackets++
    else if (css[i] === ']') brackets--
    else if (!parentheses && !brackets && (css[i] === '{' || css[i] === ';')) return i
  }
  return css.length
}

function blockEnd(css: string, open: number): number {
  let depth = 1, parentheses = 0
  for (let i = open + 1; i < css.length; i++) {
    const opaque = opaqueEnd(css, i)
    if (opaque !== null) { i = opaque - 1; continue }
    if (css[i] === '(') parentheses++
    else if (css[i] === ')') parentheses--
    else if (!parentheses && css[i] === '{') depth++
    else if (!parentheses && css[i] === '}' && --depth === 0) return i
  }
  return css.length
}

function selectors(prelude: string): string[] {
  const result: string[] = []
  let start = 0, parentheses = 0, brackets = 0
  for (let i = 0; i < prelude.length; i++) {
    const opaque = opaqueEnd(prelude, i)
    if (opaque !== null) { i = opaque - 1; continue }
    if (prelude[i] === '(') parentheses++
    else if (prelude[i] === ')') parentheses--
    else if (prelude[i] === '[') brackets++
    else if (prelude[i] === ']') brackets--
    else if (prelude[i] === ',' && !parentheses && !brackets) { result.push(prelude.slice(start, i)); start = i + 1 }
  }
  result.push(prelude.slice(start))
  return result
}

function replaceRoots(selector: string, scope: string): string {
  let result = ''
  for (let i = 0; i < selector.length;) {
    const opaque = opaqueEnd(selector, i)
    if (opaque !== null) { result += selector.slice(i, opaque); i = opaque; continue }
    if (selector[i] === '[') {
      let end = i + 1
      while (end < selector.length && selector[end] !== ']') {
        const quoted = opaqueEnd(selector, end)
        end = quoted ?? end + 1
      }
      const attribute = selector.slice(i, end + 1)
      result += /^\[\s*data-ds-project(?:\s*\]|\s*=)/i.test(attribute) ? scope : attribute
      i = end + 1
    } else if (selector.startsWith(':root', i) && !/[\w-]/.test(selector[i + 5] ?? '')) {
      result += scope; i += 5
    } else { result += selector[i]; i++ }
  }
  return result
}

/** Keep an outer release's utility rule out of any nested release instance. */
function excludeNested(selector: string, scope: string): string {
  const boundary = `:not(:where(${scope} [data-release-theme-scope], ${scope} [data-release-theme-scope] *))`
  let parentheses = 0, brackets = 0
  for (let i = 0; i < selector.length; i++) {
    const opaque = opaqueEnd(selector, i)
    if (opaque !== null) { i = opaque - 1; continue }
    if (selector[i] === '(') parentheses++
    else if (selector[i] === ')') parentheses--
    else if (selector[i] === '[') brackets++
    else if (selector[i] === ']') brackets--
    else if (!parentheses && !brackets && selector[i] === ':' && (selector[i + 1] === ':' || /^:(?:before|after|first-line|first-letter)\b/.test(selector.slice(i)))) {
      return selector.slice(0, i) + boundary + selector.slice(i)
    }
  }
  return selector + boundary
}

/**
 * Scope rules emitted by the controlled release token/pattern compilers.
 * Declaration bodies remain untouched. Grouping rules recurse; keyframes,
 * font-face and other declaration at-rules retain their original bytes.
 * This is not a parser for arbitrary CSS nesting or third-party stylesheets.
 */
export function scopeReleaseCss(css: string, scope: string): string {
  let result = '', start = 0
  while (start < css.length) {
    const boundary = ruleBoundary(css, start)
    if (boundary === css.length) return result + css.slice(start)
    if (css[boundary] === ';') { result += css.slice(start, boundary + 1); start = boundary + 1; continue }
    const end = blockEnd(css, boundary)
    if (end === css.length) return result + css.slice(start)
    const prelude = css.slice(start, boundary), body = css.slice(boundary + 1, end)
    const significant = prelude.replace(/^(?:\s|\/\*[\s\S]*?\*\/)+/, '')
    if (significant.startsWith('@')) {
      const grouped = /^@(?:media|supports|layer|container|document|scope|starting-style)\b/i.test(significant)
      result += prelude + '{' + (grouped ? scopeReleaseCss(body, scope) : body) + '}'
    } else {
      const scoped = selectors(prelude).map(part => {
        const original = part.trim(), rewritten = replaceRoots(original, scope)
        if (rewritten.replace(/\/\*[\s\S]*?\*\//g, '').trim() === scope) return rewritten
        return excludeNested(rewritten === original ? `${scope} ${original}` : rewritten, scope)
      }).join(', ')
      result += scoped + '{' + body + '}'
    }
    start = end + 1
  }
  return result
}
