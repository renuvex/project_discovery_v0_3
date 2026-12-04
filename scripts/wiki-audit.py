"""Read-only integrity check for this discovery package and its small wiki."""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT / "docs"
LINK = re.compile(r"(?<!!)\[[^\]]+\]\(([^)]+)\)")
DIGEST = re.compile(r"^\| ([^|]+\.md) \| `([0-9a-f]{64})` \|$", re.M)
DISCOVERY_LINK = re.compile(r"^- \[[^]]+\.md\]\((discovery/[^)]+\.md)\)", re.M)
# Keşif belgelerindeki aday yetenek kataloglarının önekleri (test, matris ve SRC kimlikleri hariç).
CANDIDATE_PREFIXES = "ASI|AIE|CBP|CA|GAP|HCA|LEX|MMX|PTE|RDL|SCE|SIR|SRE|SU|TVX|UWE|ADX"
CANDIDATE_ROW = re.compile(rf"^\| \*{{0,2}}((?:{CANDIDATE_PREFIXES})-\d{{2,3}})\b", re.M)
CANDIDATE_ID = re.compile(rf"`((?:{CANDIDATE_PREFIXES})-\d{{2,3}})`")
errors: list[str] = []


def fail(message: str) -> None:
    errors.append(message)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def check_links() -> int:
    count = 0
    for document in [PROJECT / "AGENTS.md", *ROOT.rglob("*.md")]:
        for raw in LINK.findall(document.read_text(encoding="utf-8")):
            target = raw.split("#", 1)[0].split("?", 1)[0]
            if not target or "://" in target or target.startswith("mailto:"):
                continue
            count += 1
            resolved = (document.parent / target).resolve()
            if resolved != PROJECT and PROJECT not in resolved.parents:
                fail(f"outside project: {document.relative_to(PROJECT)} -> {raw}")
            elif not resolved.exists():
                fail(f"broken link: {document.relative_to(PROJECT)} -> {raw}")
    return count


def check_sources() -> tuple[int, int]:
    manifest = json.loads((ROOT / "source-manifest.json").read_text(encoding="utf-8"))
    sections = json.loads((ROOT / "source-sections.json").read_text(encoding="utf-8"))
    for entry in manifest:
        path = ROOT / entry["path"]
        if not path.is_file() or digest(path) != entry["sha256"]:
            fail(f"source digest mismatch: {entry['path']}")
    if len(manifest) != 14:
        fail(f"source count changed: {len(manifest)}")
    ids = [item["id"] for item in sections]
    if ids != [f"SRC-{number:03d}" for number in range(1, 294)]:
        fail("source section IDs are not SRC-001..SRC-293 in order")
    for item in sections:
        source = (ROOT / item["source"]).resolve()
        if ROOT not in source.parents or not source.is_file():
            fail(f"source section path invalid: {item['id']}")
            continue
        lines = source.read_text(encoding="utf-8").splitlines()
        if not 1 <= item["line_start"] <= item["line_end"] <= len(lines):
            fail(f"source section line range invalid: {item['id']}")
    return len(manifest), len(sections)


def check_routing() -> int:
    index = (ROOT / "INDEX.md").read_text(encoding="utf-8")
    agents = (PROJECT / "AGENTS.md").read_text(encoding="utf-8")
    paths = DISCOVERY_LINK.findall(index)
    actual = {str(path.relative_to(ROOT)).replace("\\", "/") for path in (ROOT / "discovery").glob("*.md")}
    if len(paths) != len(set(paths)) or set(paths) != actual:
        fail("INDEX discovery entries differ from docs/discovery files")
    for path in paths:
        if f"(docs/{path})" not in agents:
            fail(f"AGENTS task routing omits {path}")
    required_pages = {
        "Hot_Context.md": ["## Şu an", "## Bilinmesi gereken sınırlar", "## Sonraki okuma"],
        "01_Project/Current_Status.md": ["## Doğrulanmış durum", "## Sıradaki çalışma kapısı"],
        "01_Project/Open_Questions.md": ["## Mevcut karar kapıları"],
    }
    for name, headings in required_pages.items():
        page = ROOT / "wiki" / name
        if not page.is_file():
            fail(f"wiki page missing: docs/wiki/{name}")
            continue
        content = page.read_text(encoding="utf-8")
        for heading in headings:
            if heading not in content:
                fail(f"wiki heading missing: docs/wiki/{name}: {heading}")
        if name == "Hot_Context.md" and len(content.split()) > 500:
            fail("Hot_Context.md exceeds 500 words")
    for name in ["TEMPLATE.md"]:
        if not (ROOT / "integrations" / name).is_file():
            fail(f"integration registry/template missing: {name}")
    if "## API entegrasyon kaydı" not in index or "## Geliştirme hafızası" not in index:
        fail("central INDEX lacks integration registry or wiki routing")
    return len(paths)


def check_audit_digests() -> tuple[int, int]:
    """Sabit kaynak satırları zorunlu; keşif belgesi satırları denetim anının tarihsel kaydıdır.

    Keşif belgeleri yaşayan belgelerdir. Denetimden sonra değişmeleri hata değildir;
    yalnız kaç tanesinin denetim anındaki sürümden ayrıldığı bilgi olarak raporlanır.
    """
    audit = ROOT / "discovery/HOLISTIC-EXPERIENCE-AUDIT.md"
    count = changed = 0
    for filename, expected in DIGEST.findall(audit.read_text(encoding="utf-8")):
        count += 1
        if re.match(r"^\d{2}-", filename):
            path = ROOT / "sources" / filename
            if not path.is_file() or digest(path) != expected:
                fail(f"audit source digest mismatch: {filename}")
            continue
        path = ROOT / "discovery" / filename
        if not path.is_file():
            fail(f"audit snapshot names a missing discovery file: {filename}")
        elif digest(path) != expected:
            changed += 1
    return count, changed


def check_capability_map() -> int:
    """Haritadaki her aday kimliği bir keşif belgesinde tanımlı olmalı."""
    path = ROOT / "CAPABILITY-MAP.md"
    if not path.is_file():
        fail("capability map missing: docs/CAPABILITY-MAP.md")
        return 0
    defined: set[str] = set()
    for document in (ROOT / "discovery").glob("*.md"):
        defined.update(CANDIDATE_ROW.findall(document.read_text(encoding="utf-8")))
    mapped = set(CANDIDATE_ID.findall(path.read_text(encoding="utf-8")))
    for missing in sorted(mapped - defined):
        fail(f"capability map names an unknown candidate: {missing}")
    for unmapped in sorted(defined - mapped):
        fail(f"candidate not placed in capability map: {unmapped}")
    return len(mapped)


def main() -> int:
    try:
        links = check_links()
        sources, sections = check_sources()
        discovery = check_routing()
        digests, snapshot_changed = check_audit_digests()
        candidates = check_capability_map()
    except (OSError, ValueError, KeyError, TypeError) as exc:
        fail(f"cannot complete audit: {exc}")
        links = sources = sections = discovery = digests = snapshot_changed = candidates = 0
    print(
        f"links={links} sources={sources} sections={sections} discovery={discovery} "
        f"audit_digests={digests} candidates_mapped={candidates}"
    )
    if snapshot_changed:
        print(f"INFO {snapshot_changed} discovery file(s) changed since the holistic experience audit snapshot")
    for error in errors:
        print(f"ERROR {error}")
    print("PASS" if not errors else f"FAIL ({len(errors)} errors)")
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
