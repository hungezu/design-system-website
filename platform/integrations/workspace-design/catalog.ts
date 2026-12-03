import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { projects } from '../../src/data/projects/index'
import { releasesForProject, type ReleaseCatalogEntry } from '../../src/services/release-catalog'
import { FrozenResourceListError as ResolutionError, readFrozenResourceList, type FrozenListSection } from '../../src/services/frozen-resource-list'

const assets = resolve(import.meta.dirname, '../../public/release-assets')
const normalize = (value: string) => value.normalize('NFKC').replace(/\s+/g, '').toLowerCase()
const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
export type Include = FrozenListSection
export { ResolutionError }

export async function resolveResourceList(input: { project: string; version?: string; include?: Include[] }) {
  const matches = projects.filter(project => [project.id, project.releaseProjectId, project.name, project.shortName]
    .some(alias => alias && normalize(alias) === normalize(input.project)))
  if (matches.length !== 1) {
    throw new ResolutionError(matches.length ? 'AMBIGUOUS_PROJECT' : 'UNKNOWN_PROJECT', '请指定本机冻结目录中的项目。', (matches.length ? matches : projects).map(p => ({ id: p.id, name: p.name })))
  }
  const project = matches[0]
  const index = JSON.parse(await readFile(resolve(assets, 'index.json'), 'utf8')) as ReleaseCatalogEntry[]
  const versions = releasesForProject(index, project.releaseProjectId).filter(entry => entry.migrationStatus === 'frozen')
  // The bundled index orders available frozen releases by preference.
  const release = input.version === undefined ? versions[0] : versions.find(entry => entry.version === input.version)
  if (!release) throw new ResolutionError('VERSION_UNAVAILABLE', '该项目的本机冻结目录没有所请求版本。', versions.map(v => v.version))
  if (release.dir !== `${project.id}/${release.version}` || !/^\d+\.\d+\.\d+$/.test(release.version)) {
    throw new ResolutionError('ASSET_IDENTITY_MISMATCH', '冻结目录身份异常。')
  }
  const directory = resolve(assets, release.dir)
  const files: Record<string, string> = {}
  const data = await readFrozenResourceList(project, release, async name => {
    const bytes = await readFile(resolve(directory, name))
    files[name] = sha256(bytes)
    const content = bytes.toString('utf8')
    return name.endsWith('.json') ? JSON.parse(content) : content
  }, new Set(input.include))
  return {
    ...data,
    source: { ...data.source, selection: input.version === undefined ? 'bundled-index-default' : 'explicit', files },
  }
}
