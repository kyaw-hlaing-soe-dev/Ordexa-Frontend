// @vitest-environment node
import { readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'

const root = resolve('src')
const config = ts.readConfigFile('tsconfig.app.json', ts.sys.readFile)
const { options, fileNames } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd())

function sourcePath(file: string) {
  return relative(root, file).split(sep).join('/')
}

function checkDependency(from: string, to: string) {
  const [layer, owner] = from.split('/')
  const [target, dependency] = to.split('/')
  if (layer === 'shared' && target !== 'shared') return 'Shared must be independent'
  if (layer === 'features' && target === 'app') return 'Features cannot depend on app'
  if (target === 'features' && (layer !== 'features' || owner !== dependency)) {
    if (to !== `features/${dependency}/index.ts`) return 'Use the public feature entry point'
  }
  if (
    to === 'shared/api/client.ts' &&
    !from.startsWith('shared/api/') &&
    !from.startsWith(`features/${owner}/api/`)
  ) {
    return 'Use a feature API for HTTP calls'
  }
}

it('resolves local dependencies and enforces frontend boundaries without cycles', () => {
  const errors: string[] = []
  const graph = new Map<string, string[]>()
  for (const file of fileNames) {
    const from = sourcePath(file)
    if (from.startsWith('../') || file.endsWith('.d.ts')) continue
    const edges: string[] = []
    graph.set(from, edges)
    const source = ts.sys.readFile(file)
    if (source === undefined) throw new Error(`Missing source: ${from}`)
    for (const { fileName: specifier } of ts.preProcessFile(source, true, true).importedFiles) {
      if (!specifier.startsWith('.') && !specifier.startsWith('@/')) continue
      // Vite resolves stylesheets outside the TypeScript module graph.
      if (specifier.endsWith('.css')) continue
      const result = ts.resolveModuleName(specifier, file, options, ts.sys).resolvedModule
      if (!result) {
        errors.push(`${from} cannot resolve ${specifier}`)
        continue
      }
      const to = sourcePath(result.resolvedFileName)
      const violation = checkDependency(from, to)
      if (violation) errors.push(`${from} -> ${to}: ${violation}`)
      edges.push(to)
    }
  }

  const visited = new Set<string>()
  const stack = new Set<string>()
  function visit(file: string) {
    if (stack.has(file)) {
      errors.push(`Cycle: ${[...stack, file].join(' -> ')}`)
      return
    }
    if (visited.has(file)) return
    visited.add(file)
    stack.add(file)
    for (const dependency of graph.get(file) ?? []) visit(dependency)
    stack.delete(file)
  }
  expect(graph.has('main.tsx')).toBe(true)
  for (const file of graph.keys()) visit(file)
  expect(errors).toEqual([])
})

function collectEmptySourceFiles(dir: string): string[] {
  const empty: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      empty.push(...collectEmptySourceFiles(full))
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      statSync(full).size === 0
    ) {
      empty.push(relative(process.cwd(), full).split(sep).join('/'))
    }
  }
  return empty
}

it('contains no zero-byte TypeScript files under src or tests', () => {
  const emptyFiles = [
    ...collectEmptySourceFiles(resolve('src')),
    ...collectEmptySourceFiles(resolve('tests')),
  ]
  expect(emptyFiles).toEqual([])
})
