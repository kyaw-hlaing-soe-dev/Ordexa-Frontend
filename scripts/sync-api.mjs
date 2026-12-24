import { format, resolveConfig } from 'prettier'
import { readFileSync, writeFileSync } from 'node:fs'
// Retain legacy UI types while the published Nest contract covers only part of the API.
const snapshot = new URL('../contracts/openapi.json', import.meta.url)
const current = JSON.parse(readFileSync(snapshot, 'utf8'))
const backend = JSON.parse(readFileSync(process.argv[2], 'utf8'), (_, value) => {
  if (value?.nullable === true && typeof value.type === 'string') {
    const schema = { ...value }
    delete schema.nullable
    return { ...schema, type: [schema.type, 'null'] }
  }
  return value
})
Object.assign(current.components.schemas, backend.components.schemas)
current.components.securitySchemes = backend.components.securitySchemes
for (const [path, operation] of Object.entries(backend.paths)) {
  if (path.startsWith('/api/v1/')) current.paths[path.slice('/api/v1'.length)] = operation
  else if (path.startsWith('/health/'))
    current.paths[path] = { servers: [{ url: '/' }], ...operation }
}
writeFileSync(
  snapshot,
  await format(JSON.stringify(current), { ...(await resolveConfig(snapshot)), parser: 'json' }),
)
