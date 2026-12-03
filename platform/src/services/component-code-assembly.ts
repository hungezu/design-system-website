/** Snippet sections are code fragments, never a promise of trailing newlines. */
export function componentCodeSections(snippet:{state?:string;imports?:string;jsx:string}) {
 const imports=snippet.imports?.trimEnd()??''
 const source=(snippet.state??'')+'\n'+snippet.jsx
 const hooks=['useState','useRef','useEffect','useLayoutEffect','useMemo','useCallback','useId']
 const existing=new Set([...imports.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']react["']/g)].flatMap(match=>match[1].split(',').map(value=>value.trim().split(/\s+as\s+/).pop())))
 const missing=hooks.filter(hook=>new RegExp('\\b'+hook+'\\s*(?:<|\\()').test(source)&&!existing.has(hook))
 return {imports:(missing.length?'import { '+missing.join(', ')+' } from "react"\n':'')+(imports?imports+'\n':''),state:snippet.state?.trimEnd()?snippet.state.trimEnd()+'\n':''}
}
