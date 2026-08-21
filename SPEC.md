# Governed Memory Record — Specification

Version 0.1 · MIT licensed

A **Governed Memory Record** (GMR) is a single, typed unit of memory that an AI
agent or a person can act on. Every record carries its own **provenance** (who
created it), **scope** (who can see it), and **governance state** (whether a
human has approved it). This document defines the format.

Key words *MUST*, *SHOULD*, and *MAY* are used as in RFC 2119.

---

## 1. The record

A GMR is a JSON object with the following fields.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | Stable unique identifier (UUID recommended). |
| `type` | [`MemoryType`](#2-memory-types) | yes | The kind of memory. |
| `content` | object | yes | The memory payload. Shape depends on `type` (§2). |
| `source` | string | yes | Where the record originated: a tool or channel (e.g. `claude`, `chatgpt`, `gemini`, `cursor`, `manual`, `slack`). |
| `scope` | [`Scope`](#3-scope--inheritance) | yes | `personal`, `team`, or `organization`. |
| `status` | [`Status`](#4-governance-lifecycle) | yes | Governance state (e.g. `pending`, `approved`). |
| `provenance` | [`Provenance`](#5-provenance) | yes | Who proposed and (optionally) approved the record. |
| `confidence` | number | no | Extraction confidence in `[0, 1]`. |
| `reinforcement_count` | integer | no | How many times the record has been re-observed. Default `0`. |
| `pinned` | boolean | no | Whether the record is pinned. Default `false`. |
| `session_id` | string \| null | no | The capture session the record was extracted from, if any. |
| `created_at` | string | yes | ISO 8601 timestamp. |
| `updated_at` | string | yes | ISO 8601 timestamp. |

Implementations *MAY* add namespaced extension fields (prefix `x_`). Consumers
*MUST* ignore unknown `x_` fields rather than reject the record.

---

## 2. Memory types

`type` *MUST* be one of:

| `type` | Meaning | Typical `content` |
|---|---|---|
| `decision` | A choice that was made and should hold. | `{ "statement": string, "rationale"?: string }` |
| `preference` | A standing preference or convention. | `{ "statement": string }` |
| `entity` | A person, system, or thing and its attributes. | `{ "name": string, "attributes"?: object }` |
| `open_question` | An unresolved question to revisit. | `{ "question": string, "context"?: string }` |
| `coding_rule` | A rule that constrains how code is written. | `{ "statement": string }` |
| `tool_choice` | A settled choice of tool/library/service. | `{ "statement": string }` |
| `workflow` | A repeatable procedure. | `{ "name": string, "steps"?: string[] }` |

`content` is an object so each type can carry structured fields. The shapes above
are the recommended conventions; the schema validates `content` as an object and
leaves per-type shape to the implementation.

---

## 3. Scope & inheritance

`scope` places a record in a visibility layer:

- `personal` — private to one user.
- `team` — shared with a team.
- `organization` — shared across the whole org.

**Inheritance rule.** A reader sees every record at their own scope **and above**,
never below:

```
organization        seen by everyone in the org
  └── team           seen by the team (inherits organization)
        └── personal seen by one user (inherits team + organization)
```

A record *MUST NOT* be surfaced to a reader below its scope. Promoting a record
(e.g. `personal` → `team`) widens who can see it; it *SHOULD* be an explicit,
attributed action.

---

## 4. Governance lifecycle

`status` *MUST* be one of `pending`, `approved`, `rejected`, `archived`,
`deleted`.

```
            propose
   (actor) ─────────▶  pending ──approve(human)──▶ approved ──▶ archived
                          │                            │
                          └──────reject(human)────▶ rejected     deleted
```

- **pending** — proposed, awaiting human review. A pending record *MUST NOT*
  govern behaviour or be loaded into an agent's active context.
- **approved** — a human has approved it. Only `approved` records govern.
- **rejected** — a human declined it. Kept for audit; never governs.
- **archived** — previously approved, retired from active context.
- **deleted** — tombstoned.

**The core invariant:** *an agent may `propose`, but only a human may `approve`.*
See §5.

---

## 5. Provenance

`provenance` records who acted on the memory.

| Field | Type | Required | Description |
|---|---|---|---|
| `actor` | [`Actor`](#actor) | yes | Who proposed the record. |
| `proposed_at` | string | yes | ISO 8601 timestamp of proposal. |
| `approved_by` | [`Actor`](#actor) | no | Who approved it. |
| `approved_at` | string | no | ISO 8601 timestamp of approval. |

### Actor

| Field | Type | Required | Description |
|---|---|---|---|
| `kind` | `"human"` \| `"agent"` \| `"system"` | yes | The kind of actor. |
| `id` | string | no | Stable id of the actor. |
| `label` | string | no | Human-readable label (e.g. `order-support`, `Priya G.`). |

**Governance constraints:**

1. If `status` is `approved`, `provenance.approved_by` and
   `provenance.approved_at` *MUST* be present.
2. `provenance.approved_by.kind` *MUST* be `"human"`. An `agent` or `system`
   actor *MUST NOT* appear as the approver. This is the write-side guarantee that
   makes the memory *governed*: an agent can propose, but it cannot approve its
   own (or any) memory into effect.

---

## 6. Conformance

An implementation is **conformant** if it:

1. Produces records that validate against
   [`schema/governed-memory-record.schema.json`](./schema/governed-memory-record.schema.json).
2. Enforces the scope inheritance rule in §3.
3. Enforces the governance lifecycle and the approver invariant in §4–5.

---

## 7. Versioning

This spec is versioned independently of any implementation. Backwards-compatible
additions (new optional fields, new `x_` extensions) increment the minor version.
Breaking changes (removing/renaming fields, changing enums) increment the major
version.
