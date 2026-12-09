"""Import metadata GEMASTIK 2024/2025 via Scrapling and the public TLX API.

Install: python -m pip install "scrapling[fetchers]"
Run:     python scripts/import-gemastik.py
No browser download is needed: TLX exposes the problem lists as JSON.
Existing manually curated metadata is preserved. All four lists must be fetched
and validated before any archive data is written.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = "https://api.tlx.toki.id/v2"
TARGETS = {
    f"gemastik-{year}-pemrograman-{stage}": (year, label, order)
    for year in (2025, 2024)
    for stage, label, order in (
        ("penyisihan", "Penyisihan Pemrograman", 1),
        ("final", "Final Pemrograman", 2),
    )
}


def read_json(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def main():
    from scrapling.fetchers import Fetcher

    def get(path):
        response = Fetcher.get(f"{API}{path}", timeout=30)
        if response.status != 200:
            raise RuntimeError(f"TLX returned HTTP {response.status}: {path}")
        return response.json()

    sets = {}
    page = 1
    count = 0
    while True:
        data = get(f"/problemsets?archiveSlug=gemastik&page={page}")["data"]
        entries = data["page"]
        for entry in entries:
            if entry["slug"] in TARGETS:
                sets[entry["slug"]] = entry
        count += len(entries)
        if len(sets) == len(TARGETS) or not entries or count >= data["totalCount"]:
            break
        page += 1

    missing = TARGETS.keys() - sets.keys()
    if missing:
        raise RuntimeError(f"Edisi tidak ditemukan di TLX: {', '.join(sorted(missing))}")

    pending = []
    for slug, (year, label, order) in TARGETS.items():
        result = get(f"/problemsets/{sets[slug]['jid']}/problems")
        stage = slug.rsplit("-", 1)[1]
        path = ROOT / "src/data/editions" / f"gemastik-{year}-{stage}-pemrograman.json"
        previous = read_json(path, {})
        previous_problems = {p["code"]: p for p in previous.get("problems", [])}
        problems = []
        aliases = set()
        for problem in result["data"]:
            alias = problem["alias"]
            info = result["problemsMap"][problem["problemJid"]]
            titles = info["titlesByLanguage"]
            title = titles.get("id") or titles.get(info["defaultLanguage"])
            if not alias or not title or alias in aliases:
                raise RuntimeError(f"Metadata soal tidak valid: {slug} / {alias}")
            aliases.add(alias)
            old = previous_problems.get(alias, {})
            problems.append({
                **old,
                "code": alias,
                "title": title,
                "tags": old.get("tags", []),
                "links": {**old.get("links", {}), "tlx": f"https://tlx.toki.id/problems/{slug}/{alias}"},
            })
        if not problems:
            raise RuntimeError(f"Daftar soal kosong: {slug}")
        pending.append((path, {
            **previous,
            "series": "gemastik",
            "year": year,
            "round": label,
            "roundOrder": order,
            "problems": problems,
        }))

    series_path = ROOT / "src/data/series.json"
    series = read_json(series_path, [])
    if not any(s["slug"] == "gemastik" for s in series):
        series.append({"slug": "gemastik", "name": "GEMASTIK"})
    for path, edition in pending:
        path.write_text(json.dumps(edition, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{path.name}: {len(edition['problems'])} soal")
    series_path.write_text(json.dumps(series, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Selesai: {len(pending)} edisi, {sum(len(e['problems']) for _, e in pending)} soal.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Impor gagal: {error}", file=sys.stderr)
        sys.exit(1)
