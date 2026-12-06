# GENERATED: contracts/job.schema.json -> datamodel-code-generator. Do not edit by hand.

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class StartedJob:
    id: str
    tenant_id: str
    store_id: str | None
    kind: str
    payload: dict[str, Any]
    attempts: int
    max_attempts: int
    checkpoint: dict[str, Any] | None
