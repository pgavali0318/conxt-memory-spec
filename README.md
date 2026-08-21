# Governed Memory Record (GMR)

**An open format for memory that AI agents can act on — with provenance, scope, and human approval built in.**

Autonomous agents are only as safe as the context they act on. Most "AI memory"
today is an unstructured blob: no record of *who* wrote it, *what tool* it came
from, *who it's shared with*, or *whether a human ever approved it*. GMR is a
small, open schema that fixes that — a typed memory record that carries its own
provenance, scope, and governance state.

It's the format behind [Conxt](https://conxt.dev), published openly so anyone can
read, write, and reason about governed memory the same way.

## Why a format?

- **Attribution.** Every record says who proposed it and who approved it — a
  human, an agent, or the system.
- **Governance.** A record isn't just data; it has a lifecycle. An agent can
  *propose*; only a human *approves*. Only approved records govern behaviour.
- **Scope.** Records are `personal`, `team`, or `organization` — and readers
  inherit everything at their level and above, never below.
- **Portability.** One typed shape works across every tool: browser chats, IDEs,
  MCP servers, agents.

## What's here

| Path | What it is |
|---|---|
| [`SPEC.md`](./SPEC.md) | The full specification |
| [`schema/governed-memory-record.schema.json`](./schema/governed-memory-record.schema.json) | JSON Schema (draft 2020-12) |
| [`types/typescript/index.ts`](./types/typescript/index.ts) | TypeScript types |
| [`types/python/governed_memory.py`](./types/python/governed_memory.py) | Python types |
| [`examples/`](./examples/) | Example records |

## 30-second tour

```jsonc
{
  "id": "b1c...",
  "type": "coding_rule",
  "content": { "statement": "Never issue a refund until charge, identity and invoice are verified." },
  "source": "claude",
  "scope": "team",
  "status": "approved",
  "provenance": {
    "actor": { "kind": "agent", "label": "order-support" },   // proposed by an agent
    "proposed_at": "2026-01-06T08:41:00Z",
    "approved_by": { "kind": "human", "label": "Priya G." },   // approved by a human
    "approved_at": "2026-01-06T09:02:00Z"
  },
  "confidence": 0.92,
  "created_at": "2026-01-06T08:41:00Z",
  "updated_at": "2026-01-06T09:02:00Z"
}
```

An agent proposed it; a human approved it; it's scoped to the team; and now it
governs. That's the whole idea.

## License

MIT — see [`LICENSE`](./LICENSE). The format is free to implement anywhere.

## Validate locally

```bash
npm install && npm test   # validates every example against the schema
```

CI runs this on every push (`.github/workflows/validate.yml`). The spec itself is
just published to GitHub — no npm package. If you host the schema at the `$id` URL
(`https://conxt.dev/spec/...`), drop the JSON file at that path so `$ref`s resolve.
