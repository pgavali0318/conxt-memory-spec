// Governed Memory Record (GMR) — TypeScript types.
// Open format: https://conxt.dev  ·  MIT licensed.

export type MemoryType =
  | 'decision'
  | 'preference'
  | 'entity'
  | 'open_question'
  | 'coding_rule'
  | 'tool_choice'
  | 'workflow'

/** Visibility layer. Readers inherit their own scope and above, never below. */
export type Scope = 'personal' | 'team' | 'organization'

/** Governance lifecycle state. Only `approved` records govern behaviour. */
export type Status = 'pending' | 'approved' | 'rejected' | 'archived' | 'deleted'

export type ActorKind = 'human' | 'agent' | 'system'

export interface Actor {
  kind: ActorKind
  id?: string
  label?: string
}

export interface Provenance {
  /** Who proposed the record. */
  actor: Actor
  proposed_at: string
  /** Who approved it. When `status` is `approved`, this MUST be a human. */
  approved_by?: Actor
  approved_at?: string
}

export interface GovernedMemoryRecord {
  id: string
  type: MemoryType
  content: Record<string, unknown>
  source: string
  scope: Scope
  status: Status
  provenance: Provenance
  confidence?: number
  reinforcement_count?: number
  pinned?: boolean
  session_id?: string | null
  created_at: string
  updated_at: string
  /** Implementations may add namespaced extension fields prefixed `x_`. */
  [x: `x_${string}`]: unknown
}
