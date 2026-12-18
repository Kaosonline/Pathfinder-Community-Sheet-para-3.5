"""Compara os arquivos de produção da raiz com a saída de `npm run prod`,
ignorando diferenças de whitespace (minimização/line endings)
e normalizando datas injetadas no build (ex.: "Latest (11/17/2026)").

Limitação conhecida: apagar TODO o whitespace também apaga espaços
significativos dentro de strings (JS/macros), então igualdade aqui prova
"iguais módulo whitespace e datas", não identidade byte a byte de conteúdo.
"""
import hashlib
import re
from pathlib import Path

# docs/ -> raiz do projeto -> repo/PF
BASE = Path(__file__).resolve().parent.parent
ROOT = BASE / "repo" / "Pathfinder Community"
PROD = ROOT / "dev" / "prod"


def strip_ws(text: str) -> str:
    text = re.sub(r"\d{1,2}/\d{1,2}/\d{4}", "DATE", text)
    return re.sub(r"\s+", "", text)


def compare(name: str) -> None:
    a = (ROOT / name).read_text(encoding="utf-8", errors="replace")
    b = (PROD / name).read_text(encoding="utf-8", errors="replace")
    na, nb = strip_ws(a), strip_ws(b)
    ha = hashlib.sha256(na.encode()).hexdigest()[:16]
    hb = hashlib.sha256(nb.encode()).hexdigest()[:16]
    print(f"{name}: raiz={len(a)} prod={len(b)} | sem-whitespace iguais={na == nb} (sha16 {ha} vs {hb})")
    if na == nb:
        return
    i = next((k for k in range(min(len(na), len(nb))) if na[k] != nb[k]), None)
    if i is None:
        print(f"  um arquivo e prefixo do outro (raiz={len(na)} prod={len(nb)} normalizados)")
        longer = na if len(na) > len(nb) else nb
        print(f"  trecho extra: ...{longer[min(len(na), len(nb)):][:200]!r}")
        return
    print(f"  primeira divergencia (sem ws) no indice {i}:")
    print(f"  raiz: ...{na[max(0, i-120):i+160]!r}")
    print(f"  prod: ...{nb[max(0, i-120):i+160]!r}")


for fname in ["pathfinder_community.html", "pathfinder_community.css", "translation.json"]:
    compare(fname)
