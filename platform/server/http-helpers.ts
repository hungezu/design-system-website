import { createHash, randomBytes, scrypt as rawScrypt, timingSafeEqual } from 'node:crypto'
import { createReadStream, existsSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { hasValidPasswordLength } from '../src/services/password-policy'

const scrypt = promisify(rawScrypt)

export const digest = (value: string) => createHash('sha256').update(value).digest('hex')
export const secret = () => randomBytes(32).toString('base64url')

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function requireValue(ok: unknown, message: string, status = 400): asserts ok {
  if (!ok) throw new HttpError(status, message)
}

export const text = (value: unknown, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export const emailOf = (value: unknown) => {
  const email = text(value, 254).toLowerCase()
  requireValue(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), '请输入有效的邮箱地址。')
  return email
}

export function validPassword(value: unknown): asserts value is string {
  requireValue(hasValidPasswordLength(value), '密码需为 8–128 个字符。')
}

export async function hashPassword(password: string) {
  const salt = secret()
  const hash = (await scrypt(password, salt, 64)) as Buffer
  return `${salt}:${hash.toString('hex')}`
}

export async function checkPassword(password: string, encoded: string) {
  const [salt, hash] = encoded.split(':')
  const actual = (await scrypt(password.slice(0, 129), salt, 64)) as Buffer
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'))
}

export function createRateLimiter(maxAttempts = 25, windowMs = 15 * 60_000, maxTrackedKeys = 10_000) {
  const attempts = new Map<string, { count: number; until: number }>()
  return {
    limit(req: IncomingMessage, subject = 'auth') {
      const now = Date.now()
      for (const [key, item] of attempts) {
        if (item.until < now) attempts.delete(key)
      }
      const ip = req.socket.remoteAddress ?? 'unknown'
      const key = `${ip}:${subject}`
      const existing = attempts.get(key)
      if (!existing && attempts.size >= maxTrackedKeys) {
        const oldestKey = attempts.keys().next().value
        if (oldestKey !== undefined) attempts.delete(oldestKey)
      }
      const item = existing ?? { count: 0, until: now + windowMs }
      requireValue(item.count < maxAttempts, '尝试过于频繁，请 15 分钟后重试。', 429)
      item.count++
      attempts.delete(key)
      attempts.set(key, item)
      return key
    },
    clear(key: string) {
      attempts.delete(key)
    },
  }
}

export async function body(req: IncomingMessage, maxBytes = 4_000_000): Promise<Record<string, unknown>> {
  requireValue(req.headers['content-type']?.startsWith('application/json'), '请求必须使用 JSON。', 415)
  const chunks: Buffer[] = []
  let length = 0
  for await (const chunk of req) {
    length += chunk.length
    requireValue(length <= maxBytes, '请求内容过大。', 413)
    chunks.push(chunk)
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString() || '{}')
  } catch {
    throw new HttpError(400, '请求格式无效。')
  }
  requireValue(parsed && typeof parsed === 'object' && !Array.isArray(parsed), '请求格式无效。')
  return parsed as Record<string, unknown>
}

export const json = (res: ServerResponse, value: unknown, status = 200) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(value))
}

export function isFileWithin(directory: string, file: string) {
  const path = relative(directory, file)
  return path !== '' && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
}

export function serveFile(res: ServerResponse, base: string, requestPath: string, spa = false) {
  let file = resolve(base, `.${requestPath}`)
  requireValue(file.startsWith(`${base}${sep}`) || file === base, '无效文件路径。', 403)
  if (spa && (!extname(file) || requestPath === '/')) file = resolve(base, 'index.html')
  requireValue(existsSync(file) && file !== base, '文件不存在。', 404)
  return sendFile(res, file, requestPath)
}

const textMimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
}

const binaryMimeTypes: Record<string, string> = {
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.tgz': 'application/gzip',
  '.ico': 'image/x-icon',
}

const immutableAssetPattern = /^\/assets\/.+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2|svg|png)$/

export function sendFile(res: ServerResponse, file: string, requestPath = '') {
  const ext = extname(file)
  const contentType = textMimeTypes[ext] ?? binaryMimeTypes[ext] ?? 'application/octet-stream'
  const cacheControl =
    ext === '.html'
      ? 'no-store'
      : immutableAssetPattern.test(requestPath)
        ? 'public, max-age=31536000, immutable'
        : 'private, max-age=0'
  const stat = statSync(file)
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Cache-Control': cacheControl,
  })
  createReadStream(file).pipe(res)
}
