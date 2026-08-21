"""Governed Memory Record (GMR) — Python types.

Open format: https://conxt.dev  ·  MIT licensed.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal, Optional

MemoryType = Literal[
    "decision", "preference", "entity", "open_question",
    "coding_rule", "tool_choice", "workflow",
]

# Readers inherit their own scope and above, never below.
Scope = Literal["personal", "team", "organization"]

# Governance lifecycle. Only "approved" records govern behaviour.
Status = Literal["pending", "approved", "rejected", "archived", "deleted"]

ActorKind = Literal["human", "agent", "system"]


@dataclass
class Actor:
    kind: ActorKind
    id: Optional[str] = None
    label: Optional[str] = None


@dataclass
class Provenance:
    actor: Actor                       # who proposed the record
    proposed_at: str
    approved_by: Optional[Actor] = None  # when status == "approved", MUST be a human
    approved_at: Optional[str] = None


@dataclass
class GovernedMemoryRecord:
    id: str
    type: MemoryType
    content: dict[str, Any]
    source: str
    scope: Scope
    status: Status
    provenance: Provenance
    created_at: str
    updated_at: str
    confidence: Optional[float] = None
    reinforcement_count: int = 0
    pinned: bool = False
    session_id: Optional[str] = None
    extensions: dict[str, Any] = field(default_factory=dict)  # x_-prefixed fields
