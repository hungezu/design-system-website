import { realpathSync } from 'node:fs'
import path from 'node:path'

export function isDirectoryDescendant(directory: string, target: string, paths = path): boolean {
  const relative = paths.relative(directory, target)
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${paths.sep}`) && !paths.isAbsolute(relative)
}

export function installedPackageRoot(packageDirectory: string, modulesDirectory: string): string {
  // Resolve the Consumer's parent, but keep node_modules itself as the physical boundary.
  // A junction of all node_modules into a source tree must not relax that boundary.
  const modulesRoot = path.join(realpathSync(path.dirname(path.resolve(modulesDirectory))), path.basename(modulesDirectory))
  const installedRoot = realpathSync(packageDirectory)
  if (!isDirectoryDescendant(modulesRoot, installedRoot)) throw new Error('Consumer 不能通过源码软链接或安装目录之外的包自证。')
  return installedRoot
}

export function installedPackageEntry(packageRoot: string, entry: string): string {
  const executable = realpathSync(path.resolve(packageRoot, entry))
  if (path.isAbsolute(entry) || !isDirectoryDescendant(packageRoot, executable)) throw new Error('安装包根入口必须位于实际安装包目录内。')
  return executable
}
