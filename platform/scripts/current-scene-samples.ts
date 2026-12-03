import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
export const fileHash = (path:string) => createHash('sha256').update(readFileSync(path)).digest('hex')
export function sceneGeneratorSources(root:string) {
  const folder=join(root,'integrations/workspace-design/scene-examples')
  const paths=readdirSync(folder).filter(name=>/\.(tsx?|css|html|json)$/.test(name)).map(name=>join(folder,name))
  paths.push(...['scripts/current-scene-samples.ts','scripts/verify-current-scene-samples.ts','integrations/workspace-design/project-resource-list/SKILL.md'].map(name=>join(root,name)).filter(existsSync))
  return Object.fromEntries(paths.sort().map(path=>[relative(root,path).replaceAll('\\','/'),fileHash(path)]))
}
export function sampleFiles(root:string,prefix=''):string[] {
  return readdirSync(join(root,prefix),{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?sampleFiles(root,join(prefix,entry.name)):[join(prefix,entry.name)]).filter(path=>path!=='generation.json').sort()
}
