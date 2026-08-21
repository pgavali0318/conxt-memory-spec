// Validates every example against the schema, and asserts the governance
// invariant (an agent-approved record MUST be rejected). Run: npm test
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const schema = JSON.parse(readFileSync(join(root, 'schema/governed-memory-record.schema.json'), 'utf8'))

const ajv = new Ajv2020({ allErrors: true, strict: false })
addFormats(ajv)
const validate = ajv.compile(schema)

let failures = 0
for (const f of readdirSync(join(root, 'examples')).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(root, 'examples', f), 'utf8'))
  const ok = validate(data)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${f}`)
  if (!ok) { failures++; console.log(validate.errors) }
}

// Governance invariant: an agent cannot be the approver.
const agentApproved = {
  id: 'x', type: 'decision', content: {}, source: 'm', scope: 'team', status: 'approved',
  provenance: {
    actor: { kind: 'agent' }, proposed_at: '2026-01-01T00:00:00Z',
    approved_by: { kind: 'agent' }, approved_at: '2026-01-01T00:00:00Z',
  },
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
}
const rejected = !validate(agentApproved)
console.log(`${rejected ? 'PASS' : 'FAIL'}  negative: agent-approved record is rejected`)
if (!rejected) failures++

if (failures) { console.error(`\n${failures} check(s) failed.`); process.exit(1) }
console.log('\nAll spec checks passed.')
