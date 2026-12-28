#!/usr/bin/env python3
"""Sincroniza TODOS os arquivos GABC do GregoBase (open data, CC0).

Usa os dumps oficiais noturnos de https://gregobase.net/downloads/ em vez
de raspar canto por canto:

  - gregobase.json.gz                  metadados de todos os cantos
  - gabc/gregobase-gabc-by-source.zip  todos os .gabc, por fonte

Resultado em data/gregobase/:
  downloads/   dumps originais (cache; --force baixa de novo)
  by-source/   ZIP extraído como veio (24 mil+ arquivos .gabc)
  by-id/       um .gabc canônico por canto: <id>.gabc
               (prefere a fonte Liber Usualis 1961, depois Graduale 1961)
  index.json   índice enxuto e pesquisável de todos os cantos
  manifest.json  contagens, data do dump, hashes e licença

Uso:
  python3 tools/sync-gregobase.py            # baixa se faltar, (re)gera tudo
  python3 tools/sync-gregobase.py --force    # baixa os dumps de novo
  python3 tools/sync-gregobase.py --offline  # só usa o cache local
"""
import argparse
import gzip
import hashlib
import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "gregobase"
DOWNLOADS = DATA / "downloads"
BASE = "https://gregobase.net/downloads"
FILES = {
    "gregobase.json.gz": f"{BASE}/gregobase.json.gz",
    "gregobase-gabc-by-source.zip": f"{BASE}/gabc/gregobase-gabc-by-source.zip",
}
# Ordem de preferência da fonte para o arquivo canônico de cada canto.
SOURCE_PREFERENCE = [3, 2, 5, 1, 10, 66, 48, 7, 9, 4]
USER_AGENT = "liber-usualis-sync/1.0 (+https://gregobase.net/downloads/)"


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def download(name, url, force, offline):
    dest = DOWNLOADS / name
    if dest.exists() and not force:
        print(f"cache: {name} ({dest.stat().st_size/1e6:.1f} MB)")
        return dest
    if offline:
        sys.exit(f"--offline mas falta {dest}")
    print(f"baixando {url} …")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    tmp = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(req) as resp, open(tmp, "wb") as out:
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            out.write(chunk)
    tmp.rename(dest)
    print(f"  {name}: {dest.stat().st_size/1e6:.1f} MB")
    return dest


def source_rank(folder):
    m = re.match(r"(\d+)-", folder)
    if not m:
        return len(SOURCE_PREFERENCE) + 1
    sid = int(m.group(1))
    return SOURCE_PREFERENCE.index(sid) if sid in SOURCE_PREFERENCE else len(SOURCE_PREFERENCE)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="baixar os dumps de novo")
    ap.add_argument("--offline", action="store_true", help="usar só o cache local")
    args = ap.parse_args()

    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    json_gz = download("gregobase.json.gz", FILES["gregobase.json.gz"], args.force, args.offline)
    zip_path = download(
        "gregobase-gabc-by-source.zip",
        FILES["gregobase-gabc-by-source.zip"],
        args.force,
        args.offline,
    )

    dump = json.loads(gzip.open(json_gz, "rt", encoding="utf-8").read())
    chants = dump["chants"]
    print(f"dump de {dump['generated']}: {len(chants)} cantos, licença {dump['license']}")

    # --- extrai o ZIP como veio -------------------------------------------
    by_source = DATA / "by-source"
    by_source.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path) as zf:
        names = zf.namelist()
        for name in names:
            dest = by_source / name
            if not dest.resolve().is_relative_to(by_source.resolve()):
                sys.exit(f"caminho inseguro no ZIP: {name}")
        zf.extractall(by_source)
    gabc_files = sorted(by_source.rglob("*.gabc"))
    print(f"by-source/: {len(gabc_files)} arquivos .gabc extraídos")

    # --- um arquivo canônico por canto ------------------------------------
    # nome: <página>--<uso>--<incipit>--<versão>--<id>[.<parte>].gabc
    pattern = re.compile(r"--(\d+)(?:\.(\d+))?\.gabc$")
    per_id = {}
    for path in gabc_files:
        m = pattern.search(path.name)
        if not m:
            continue
        cid, part = int(m.group(1)), int(m.group(2) or 0)
        per_id.setdefault(cid, []).append((source_rank(path.parent.name), part, path))

    by_id = DATA / "by-id"
    by_id.mkdir(parents=True, exist_ok=True)
    written = 0
    for cid, entries in per_id.items():
        best_rank = min(e[0] for e in entries)
        parts = sorted((e for e in entries if e[0] == best_rank), key=lambda e: e[1])
        texts = [p.read_text(encoding="utf-8", errors="replace") for _, _, p in parts]
        if len(texts) == 1:
            content = texts[0]
        else:
            # junta as partes (estrofes/seções) sob o cabeçalho da primeira
            head, _, body = texts[0].partition("%%")
            bodies = [body.strip()]
            for extra in texts[1:]:
                bodies.append(extra.partition("%%")[2].strip())
            content = head + "%%\n" + "\n\n".join(bodies) + "\n"
        if "%%" not in content:
            print(f"aviso: canto {cid} sem %% no GABC", file=sys.stderr)
        (by_id / f"{cid}.gabc").write_text(content, encoding="utf-8")
        written += 1
    print(f"by-id/: {written} arquivos .gabc canônicos")

    # --- índice pesquisável ------------------------------------------------
    index = []
    for c in chants:
        index.append(
            {
                "id": c["id"],
                "incipit": c["incipit"],
                "usage": c["usage"],
                "usage_label": c["usage_label"],
                "mode": c["mode"],
                "version": c["version"],
                "sources": [
                    {"id": s["id"], "title": s["title"], "year": s["year"], "page": s["page"]}
                    for s in c["sources"]
                ],
                "file": f"data/gregobase/by-id/{c['id']}.gabc" if c["id"] in per_id else None,
                "url": c["url"],
            }
        )
    # O índice é fatiado em partes de ~1 MB para caber em qualquer
    # hospedagem/envio; liber.js junta as partes ao carregar.
    chant_parts = []
    for start in range(0, len(index), 3500):
        part_name = f"chants-{len(chant_parts) + 1}.json"
        (DATA / part_name).write_text(
            json.dumps(index[start:start + 3500], ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        chant_parts.append(part_name)
    index_path = DATA / "index.json"
    index_path.write_text(
        json.dumps(
            {
                "generated": dump["generated"],
                "license": dump["license"],
                "license_url": dump["license_url"],
                "usages": dump["usages"],
                "sources": dump["sources"],
                "chant_parts": chant_parts,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        ),
        encoding="utf-8",
    )
    print(f"index.json + {len(chant_parts)} partes: {len(index)} cantos")

    manifest = {
        "generated": dump["generated"],
        "license": dump["license"],
        "license_url": dump["license_url"],
        "source_page": "https://gregobase.net/downloads/",
        "chants_in_dump": len(chants),
        "chants_with_gabc_file": written,
        "gabc_files_by_source": len(gabc_files),
        "downloads": {
            name: {"bytes": (DOWNLOADS / name).stat().st_size, "sha256": sha256(DOWNLOADS / name)}
            for name in FILES
        },
    }
    (DATA / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
