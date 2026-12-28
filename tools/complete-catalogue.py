#!/usr/bin/env python3
"""Completa o catálogo cantos-adicionais.js a partir do GregoBase local.

Para cada entrada com slug `gabc` sem arquivo em gabc/<slug>.gabc, procura
correspondência exata de incipit no índice local (data/gregobase/index.json,
gerado por tools/sync-gregobase.py). Só aceita correspondência inequívoca:

  - um único candidato; ou
  - exatamente um candidato da fonte Liber Usualis 1961 (id 3); ou
  - todos os candidatos com mesmo uso e modo (mesma peça duplicada).

Títulos "(Ambrosiano)" nunca são aceitos automaticamente: é outra melodia.
Ambíguos e não encontrados ficam no relatório, sem inventar ligação.

Saídas:
  gabc/<slug>.gabc            cópia do arquivo canônico aceito
  data/catalogue-report.json  estado de cada entrada + id do GregoBase
"""
import json
import re
import difflib
import hashlib
import shutil
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_PREFERENCE = [3, 2, 5, 10, 48, 66, 7, 9, 1, 4]


def normalize(text):
    text = unicodedata.normalize("NFD", str(text or ""))
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.replace("æ", "ae").replace("Æ", "ae").replace("œ", "oe").replace("Œ", "oe")
    text = re.sub(r"[^a-z0-9 ]+", " ", text.lower())
    return re.sub(r"\s+", " ", text).strip()


def base_title(title):
    # remove qualificadores entre parênteses e reticências
    title = re.sub(r"\([^)]*\)", " ", title)
    title = title.replace("...", " ").replace("…", " ")
    return normalize(title)


def rank(candidate):
    ranks = [
        SOURCE_PREFERENCE.index(s["id"]) if s["id"] in SOURCE_PREFERENCE else len(SOURCE_PREFERENCE)
        for s in candidate["sources"]
    ]
    return min(ranks) if ranks else len(SOURCE_PREFERENCE) + 1


def main():
    catalogue_text = (ROOT / "cantos-adicionais.js").read_text(encoding="utf-8")
    catalogue = json.loads(catalogue_text[catalogue_text.index("{") : catalogue_text.rindex("}") + 1])
    index = json.loads((ROOT / "data/gregobase/index.json").read_text(encoding="utf-8"))

    by_incipit = {}
    for chant in index["chants"]:
        if chant["file"]:
            by_incipit.setdefault(normalize(chant["incipit"]), []).append(chant)

    # hash dos arquivos canônicos, para reconhecer cópias já feitas
    by_hash = {}
    for chant in index["chants"]:
        if chant["file"]:
            data = (ROOT / chant["file"]).read_bytes()
            by_hash.setdefault(hashlib.sha256(data).hexdigest(), chant["id"])

    report = {"accepted": [], "ambiguous": [], "not_found": [], "already_present": [], "href_ids": []}
    mapping = {}

    for section_key, section in catalogue.items():
        for chant in section["chants"]:
            title = chant["title"]
            # entradas com link direto para o GregoBase já têm id conhecido
            href = chant.get("href", "")
            m = re.search(r"gregobase\.(?:net/chant/|selapa\.net/chant\.php\?id=)(\d+)", href)
            if m:
                gid = int(m.group(1))
                mapping[f"{section_key}/{title}"] = gid
                report["href_ids"].append({"section": section_key, "title": title, "gregobase_id": gid})

            slug = chant.get("gabc")
            if not slug:
                continue
            dest = ROOT / "gabc" / f"{slug}.gabc"
            if dest.exists():
                gid = by_hash.get(hashlib.sha256(dest.read_bytes()).hexdigest())
                if not gid:
                    cands = by_incipit.get(base_title(title), [])
                    liber = [c for c in cands if any(s_["id"] == 3 for s_ in c["sources"])]
                    if len(cands) == 1:
                        gid = cands[0]["id"]
                    elif len(liber) == 1:
                        gid = liber[0]["id"]
                entry = {"section": section_key, "title": title, "slug": slug}
                if gid:
                    entry["gregobase_id"] = gid
                    mapping[f"{section_key}/{title}"] = gid
                report["already_present"].append(entry)
                continue

            candidates = by_incipit.get(base_title(title), [])
            entry = {"section": section_key, "title": title, "slug": slug}
            if not candidates:
                close = difflib.get_close_matches(base_title(title), list(by_incipit), n=3, cutoff=0.82)
                if close:
                    entry["suggestions"] = [
                        {"incipit": by_incipit[k][0]["incipit"], "ids": [c["id"] for c in by_incipit[k]][:6]}
                        for k in close
                    ]
                report["not_found"].append(entry)
                continue

            chosen = None
            reason = None
            if "ambrosiano" in normalize(title):
                reason = "variante ambrosiana: não aceitar a melodia comum automaticamente"
            elif len(candidates) == 1:
                chosen, reason = candidates[0], "candidato único"
            else:
                liber = [c for c in candidates if any(s["id"] == 3 for s in c["sources"])]
                if len(liber) == 1:
                    chosen, reason = liber[0], "único candidato da fonte Liber Usualis 1961"
                elif len({(c["usage"], c["mode"]) for c in candidates}) == 1:
                    chosen = min(candidates, key=rank)
                    reason = "candidatos equivalentes (mesmo uso e modo)"
                else:
                    reason = "vários candidatos distintos"

            if chosen is None:
                entry["reason"] = reason
                entry["candidates"] = [
                    {
                        "id": c["id"],
                        "incipit": c["incipit"],
                        "usage": c["usage"],
                        "mode": c["mode"],
                        "version": c["version"],
                        "sources": [s["title"] for s in c["sources"]],
                    }
                    for c in candidates[:12]
                ]
                report["ambiguous"].append(entry)
                continue

            shutil.copyfile(ROOT / chosen["file"], dest)
            # aplica a convenção do upstream (cue de repetição em <nlba>)
            try:
                subprocess.run(
                    ["node", "-e",
                     "const fs=require('fs');const {wrapRepeatCueInNlba}=require('./repeat-cue.js');"
                     "const f=process.argv[1];const g=fs.readFileSync(f,'utf8');"
                     "const i=g.indexOf('\n%%\n');if(i>-1){const head=g.slice(0,i+4);"
                     "fs.writeFileSync(f,head+wrapRepeatCueInNlba(g.slice(i+4)));}",
                     str(dest)],
                    cwd=ROOT, check=True, capture_output=True, text=True, timeout=30,
                )
            except Exception as exc:  # node ausente: mantém a cópia crua
                print(f"aviso: não aplicou nlba em {dest.name}: {exc}")
            mapping[f"{section_key}/{title}"] = chosen["id"]
            entry.update({"gregobase_id": chosen["id"], "reason": reason})
            report["accepted"].append(entry)

    report["counts"] = {k: len(v) for k, v in report.items()}
    report["mapping"] = mapping
    out = ROOT / "data/catalogue-report.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report["counts"], ensure_ascii=False, indent=2))
    print(f"relatório: {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
