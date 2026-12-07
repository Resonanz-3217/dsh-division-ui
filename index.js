/**
 * Host half of The Division theme bundle.
 *
 * The theme is painted entirely by the Client half. This module exists for one
 * reason: to publish the plugin's `Config`, which DSH projects into the Settings
 * form and persists into the profile patch. Nothing here touches a Host service.
 *
 * How the settings surface finds this schema
 * ------------------------------------------
 * DSH reads `Config` off the plugin module namespace when the loader mounts the
 * profile row, and only schema paths marked volatile are shown and writable. The
 * namespace is the **profile row id** this package's `cordis.patch.yml` inserts
 * (`dsh-division-ui`), not a free-form string.
 *
 * Why schemastery is resolved at runtime
 * --------------------------------------
 * The package declares no dependency on schemastery, and a plain
 * `import z from 'schemastery'` would make the whole row — and with it the theme
 * — fail to load on any profile where that module is not reachable. Instead the
 * builder is looked up across the roots DSH itself uses, and when none answers
 * `Config` is omitted: the theme keeps working and only the form is absent.
 *
 * The bare resolvers do not see the bundled copy, because DSH ships it inside
 * `app.asar` (`<resources>/app.asar/dsh/node_modules/...`), which is only on the
 * module path of the Electron process itself. Hence the explicit probe of the
 * launch resources below.
 */
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Package names that may carry the Schemastery builder. */
const SCHEMA_SPECS = ['@deepseek-ai/schemastery', 'schemastery']

/**
 * Settings this theme exposes.
 *
 * Keys are stable and match the CSS custom properties the Client half writes
 * (`THEME_TUNABLES`), so a Settings surface only has to change a value here for
 * the appearance to follow. Defaults are the shipped appearance, so an absent or
 * empty config paints exactly the same theme.
 */
const FIELD_DEFAULTS = Object.freeze({
  /** Chart opacity behind the transcript, 0-100. */
  mapStrength: 100,
  /** Draw the scanline lattice over the transcript. */
  scanlines: true,
  /** Weight for Chinese labels, 300-900. */
  cjkWeight: 600,
  /** Run the reticle and the field marks behind the transcript. */
  animations: true,
  /** Letter-space Chinese labels like HUD stamps. */
  cjkTracking: true,
  /** Frame a blank new session with corner brackets. */
})

/**
 * Directories to resolve schemastery from, most likely first.
 *
 * `import.meta.url` covers a copy installed beside this package; the rest cover
 * the shipped and profile layouts. Each is tried with `createRequire`, and a
 * missing one simply throws and is skipped.
 * @returns candidate directories, de-duplicated.
 */
function resolutionRoots() {
  const roots = []
  const push = dir => {
    if (typeof dir === 'string' && dir !== '' && !roots.includes(dir)) roots.push(dir)
  }

  try {
    push(dirname(fileURLToPath(import.meta.url)))
  } catch {
    // No file URL (unlikely); the remaining roots still apply.
  }
  try {
    if (process.argv[1]) push(dirname(process.argv[1]))
  } catch {
    // No entry path.
  }
  try {
    push(process.cwd())
  } catch {
    // No working directory.
  }

  // The DSH install: <resources>/app.asar/dsh is the loader's own tree.
  const candidates = []
  try {
    if (process.resourcesPath) candidates.push(process.resourcesPath)
  } catch {
    // Not an Electron process.
  }
  try {
    if (process.execPath) candidates.push(join(dirname(process.execPath), 'resources'))
  } catch {
    // No executable path.
  }
  for (const resources of candidates) {
    push(join(resources, 'app.asar', 'dsh'))
    push(join(resources, 'app.asar'))
    push(resources)
  }

  return roots
}

/**
 * Locate a usable Schemastery builder.
 * @returns the builder, or undefined when none is reachable.
 */
function loadSchemastery() {
  for (const root of resolutionRoots()) {
    let requireHere
    try {
      requireHere = createRequire(join(root, 'noop.js'))
    } catch {
      continue
    }
    for (const spec of SCHEMA_SPECS) {
      try {
        const mod = requireHere(spec)
        const z = mod?.default ?? mod
        if (typeof z?.object === 'function' && typeof z?.string === 'function') return z
      } catch {
        // Try the next spelling or root.
      }
    }
  }
  return undefined
}

/**
 * Mark a leaf as user-editable.
 *
 * DSH refuses writes to non-volatile paths and suppresses the whole form when no
 * field is volatile. Newer Schemastery has `.volatile()`; older copies only have
 * the generic `.extra()` door, so both are tried.
 * @param leaf - the field schema.
 * @returns the same field, marked editable when possible.
 */
function markVolatile(leaf) {
  try {
    if (typeof leaf.volatile === 'function') return leaf.volatile()
    if (typeof leaf.extra === 'function') return leaf.extra('volatile', true)
  } catch {
    // A field that cannot be marked simply stays read-only.
  }
  return leaf
}

/**
 * Build the object schema over {@link FIELD_DEFAULTS}.
 * @param z - a Schemastery builder.
 * @returns the object schema.
 */
function buildSchemaWith(z) {
  const fields = {}
  for (const [key, fallback] of Object.entries(FIELD_DEFAULTS)) {
    const leaf = typeof fallback === 'boolean'
      ? z.boolean().default(fallback)
      : z.number().default(fallback)
    fields[key] = markVolatile(leaf)
  }
  return z.object(fields)
}

/** The schema DSH projects into Settings, or undefined when unavailable. */
const Config = (() => {
  try {
    const z = loadSchemastery()
    if (z === undefined) return undefined
    return buildSchemaWith(z)
  } catch {
    return undefined
  }
})()

export { Config, FIELD_DEFAULTS, buildSchemaWith, loadSchemastery, resolutionRoots }

export function apply() {}
