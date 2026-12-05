# ÜRETİLDİ: contracts/*.schema.json -> datamodel-code-generator. Elle düzenlenmez.

from __future__ import annotations

from dataclasses import dataclass

from . import currency as currency_1


@dataclass
class Money:
    amount: str
    currency: currency_1.Schema
    sourceRepresentation: str | None = None
