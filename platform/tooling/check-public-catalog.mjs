import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read = name => JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'))
const {components}=read('system.manifest.json')
const {families,infrastructure}=read(components.foundationCoverage.source)
assert.equal(new Set(components.projectScope).size, components.projectScope.length)
assert.equal(families.length,components.foundationCoverage.familyCount)
assert.equal(infrastructure.length,components.foundationCoverage.infrastructureCount)
console.log(`${components.projectScope.length} component IDs, ${families.length} React Aria families, ${infrastructure.length} infrastructure entries.`)
