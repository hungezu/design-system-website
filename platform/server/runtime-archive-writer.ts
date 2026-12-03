import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readRuntimeArchive } from './runtime-archive'

export function writeRuntimeArchive(
  root: string,
  buildId: string,
  populate: (stage: string) => void,
  options: { temporaryParent?: string; deviceFor?: (path: string) => number } = {},
) {
  if (!/^sha256:[a-f0-9]{64}$/.test(buildId)) throw new Error('版本的运行时标识无效。')
  const directory = join(root, buildId.slice(7))
  if (existsSync(directory)) return { ...readRuntimeArchive(root, buildId), created: false }
  mkdirSync(root, { recursive: true })
  const temporaryParent = options.temporaryParent ?? tmpdir()
  const deviceFor = options.deviceFor ?? (path => statSync(path).dev)
  // Assemble outside the workspace when a same-device rename is possible.
  // A different-volume temp directory cannot be atomically renamed into place.
  const stageParent = deviceFor(temporaryParent) === deviceFor(root) ? temporaryParent : root
  const container = mkdtempSync(join(stageParent, 'project-runtime-archive-'))
  const stage = join(container, buildId.slice(7))
  try {
    mkdirSync(stage)
    populate(stage)
    readRuntimeArchive(container, buildId)
    // Another writer may have finished while this stage was being assembled.
    // Preserve and verify its archive instead of replacing it.
    if (existsSync(directory)) return { ...readRuntimeArchive(root, buildId), created: false }
    renameSync(stage, directory)
    return { ...readRuntimeArchive(root, buildId), created: true }
  } finally {
    rmSync(container, { recursive: true, force: true })
  }
}
