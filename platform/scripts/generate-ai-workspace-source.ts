import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const source = readFileSync('src/services/ai-workspace-measurement.ts','utf8')
const typescript = source.replace(/^export /m,'')
writeFileSync('src/data/generated/ai-workspace-source.json',JSON.stringify({sourceSha256:createHash('sha256').update(source).digest('hex'),typescript},null,2)+'\n')
console.log('Generated AI workspace example from the shared measurement source.')
