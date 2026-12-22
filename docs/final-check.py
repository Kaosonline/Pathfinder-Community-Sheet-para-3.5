"""Checagens de consistencia da ficha D&D 3.5 Community antes da entrega.

Roda: saldo de <div>, line endings, JSON validos, referencias @{...} vs atributos
definidos (com paridade contra a ficha original), chaves data-i18n usadas vs
translation.json (paridade), nomes de subsistemas PF removidos e arquivos
declarados no sheet.json.

Uso: python docs/final-check.py
"""
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
NEW = BASE / "D&D 3.5 Community"
OLD = BASE / "repo" / "Pathfinder Community"
SRC = NEW / "dev" / "src"

problems = []


def read(p):
    return p.read_text(encoding="utf-8")


def check_div_balance(name, text):
    o, c = len(re.findall(r"<div\b", text)), len(re.findall(r"</div>", text))
    print(f"[div] {name}: {o} abertos / {c} fechados -> saldo {o - c}")
    if o != c:
        problems.append(f"div desbalanceado em {name}")


def check_lf():
    bad = []
    for p in NEW.rglob("*"):
        if p.is_file() and p.suffix in {".js", ".html", ".css", ".json", ".md"}:
            if any(x in {"node_modules", "prod", "dist", "out"} for x in p.parts):
                continue
            if b"\r\n" in p.read_bytes():
                bad.append(str(p.relative_to(NEW)))
    print(f"[lf] arquivos com CRLF: {bad}")
    if bad:
        problems.append("CRLF: " + ", ".join(bad))


def check_json():
    for p in [SRC / "translation.json", NEW / "sheet.json"]:
        try:
            json.loads(read(p))
            print(f"[json] ok: {p.name}")
        except Exception as e:
            problems.append(f"JSON invalido {p.name}: {e}")


def missing_attrs(src: Path):
    html = read(src / "index.html")
    js = "\n".join(read(p) for p in src.glob("*.js"))
    defined = set(re.findall(r'name="attr_([^"]+)"', html))
    defined |= set(re.findall(r'["\']attr_([A-Za-z0-9_-]+)["\']', js))
    refs = set(re.findall(r"@\{([^}]+)\}", html))
    builtin = {"character_name", "character_id", "selected", "target", "token_name", "whisper",
               "rolltotal", "rollname", "speaker", "player_name"}

    # Roll20 trata nomes de atributo sem diferenciar caixa, e um campo dentro de uma
    # secao repetivel e referenciado como repeating_<secao>_$X_<campo> (o fieldset o
    # define apenas como attr_<campo>). Normaliza os dois casos antes de comparar.
    def norm(name: str) -> str:
        name = re.sub(r"^repeating_[^_]+_\$X_", "", name)
        return re.sub(r"\|max$", "_max", name).lower()

    defined = {norm(d) for d in defined}
    refs = {norm(r) for r in refs}
    return {r for r in refs if r not in defined and r not in builtin and not r.startswith("selected|")}


def missing_i18n(src: Path):
    html = read(src / "index.html")
    js = "\n".join(read(p) for p in src.glob("*.js"))
    keys = set(json.loads(read(src / "translation.json")))
    used = set(re.findall(r'data-i18n(?:-title|-aria-label|-placeholder|-alt)?="([^"]+)"', html))
    used |= set(re.findall(r"\^\{([^}]+)\}", html))
    used |= set(re.findall(r"\^\{([^}]+)\}", js))
    used |= set(re.findall(r"getTranslated\('([^']+)'\)", js))
    plausible = lambda k: re.fullmatch(r"[a-z0-9][a-z0-9-]*[a-z0-9]", k) is not None
    return {k for k in used if plausible(k) and k not in keys}


def check_refs():
    na, oa = missing_attrs(SRC), missing_attrs(OLD / "dev" / "src")
    print(f"[attr] nao definidos: novo={len(na)} original={len(oa)} | regressao={sorted(na - oa)}")
    if na - oa:
        problems.append("referencias @{} novas sem atributo")
    ni, oi = missing_i18n(SRC), missing_i18n(OLD / "dev" / "src")
    print(f"[i18n] chaves faltando: novo={len(ni)} original={len(oi)} | regressao={sorted(ni - oi)}")
    if ni - oi:
        problems.append("chaves i18n novas sem traducao")


def check_removed():
    js = "\n".join(read(p) for p in SRC.glob("*.js"))
    # 'psionic' voltou como feature (aba Psionic propria, PFPsionics.js)
    for name in ["mythic", "sanity", "kineticist", "use_burn", "horror"]:
        n = len(re.findall(name, js, re.I))
        print(f"[grep js] {name}: {n}")
        if n:
            problems.append(f"{name} ainda no JS")


def check_files():
    sj = json.loads(read(NEW / "sheet.json"))
    for k in ["html", "css", "preview"]:
        exists = (NEW / sj[k]).exists()
        print(f"[sheet.json] {k}={sj[k]} existe={exists}")
        if not exists:
            problems.append(f"sheet.json aponta {k} inexistente")


check_div_balance("index.html", read(SRC / "index.html"))
check_div_balance("prod html", read(NEW / "dnd35_community.html"))
check_lf()
check_json()
check_refs()
check_removed()
check_files()

print()
if problems:
    print("PROBLEMAS:", len(problems))
    for p in problems:
        print(" -", p)
else:
    print("TUDO CERTO: nenhuma inconsistencia encontrada.")
