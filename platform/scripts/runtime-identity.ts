import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = join(directory, entry.name)
    return entry.isDirectory() ? sourceFiles(file) : [file]
  })
}

export function computeRuntimeIdentity(root = process.cwd()) {
  const source = sourceFiles(join(root, 'src')).filter(file =>
    /\.(ts|tsx|js|css|json)$/.test(file) && !/(\.test\.|\.stories\.|runtime-build\.json$)/.test(file)
  )
  const files = source.map(file => relative(root, file).split(sep).join('/'))
  const buildInputs = [
    'package-lock.json', 'package.json', 'tsconfig.app.json', 'tsconfig.delivery.json',
    'tsconfig.project-delivery.json', 'vite.project-delivery.config.ts', 'server/npm-process.ts',
    'scripts/archive-project-runtime.ts', 'scripts/ensure-project-runtime.ts',
    'server/runtime-archive-writer.ts', 'scripts/generate-token-css.ts',
    'scripts/generate-runtime-api.ts', 'scripts/third-party-notices.ts',
  ]
  files.push(...buildInputs.filter(file => existsSync(join(root, file))))
  files.sort()
  const digest = createHash('sha256')
  for (const file of files) {
    digest.update(file)
    digest.update(readFileSync(join(root, file)))
  }
  return { schema: 'runtime-identity/1', buildId: 'sha256:' + digest.digest('hex'), files }
}
