"""Integra as novas lições de M1 mantendo IDs e dados históricos de ctest.json."""
import json
from pathlib import Path

ROOT=Path(__file__).parent

# A ordem de ensino é independente dos IDs usados pelo progresso salvo.
# Primeiro cumprimentos, perguntas de bem-estar, apresentações e contatos;
# somente depois, pedidos, contexto de trabalho e vocabulário especializado.
M1_LESSON_ORDER = (80, 62, 55, 57, 58, 54, 56, 59, 60, 61, *range(63, 80))

def load_lessons():
    paths=[ROOT/"module1_pilot.json", *sorted(ROOT.glob("module1_lesson*.json"))]
    rows=[json.loads(p.read_text(encoding="utf-8")) for p in paths]
    by_id={d["id"]:d for d in rows}
    if len(by_id)!=len(rows):
        raise ValueError("IDs duplicados nos arquivos do Módulo 1")
    if set(by_id)!=set(M1_LESSON_ORDER):
        raise ValueError("Atualize M1_LESSON_ORDER ao adicionar ou remover aulas")
    seen=set()
    ordered=[]
    for lesson_id in M1_LESSON_ORDER:
        d=by_id[lesson_id]
        context=set(d.get("contextWords", []))
        # As classificações dos arquivos históricos refletem a antiga ordem.
        # Reclassificar sem mudar a lista de alvos, as frases ou os IDs.
        lexical=[w for w in d["words"] if w not in context]
        d["newWords"]=[w for w in lexical if w not in seen]
        d["reviewWords"]=[w for w in lexical if w in seen]
        seen.update(lexical)
        ordered.append(d)
    return ordered

def integrate_module1(content):
    first = next(l for l in content["lessons"] if l["mod"] == 1)
    existing={l["id"] for l in content["lessons"]}
    lessons=[]; lexicon={}; parts={}
    for data in load_lessons():
        if data["id"] in existing:
            raise ValueError(f"ID já em uso: {data['id']}")
        existing.add(data["id"])
        words=list(data["words"])
        targets=[w for b in data["blocks"] for w in b["words"]]
        if set(targets)!=set(words) or len(set(targets))!=len(targets):
            raise ValueError(f"Alvos divergentes ou repetidos: {data['id']}")
        for p in data["phrases"].values():
            for w,py in p["tokens"]:
                if py and w not in data["words"]:
                    raise ValueError(f"Palavra não cadastrada na aula {data['id']}: {w}")
        for w,info in data["words"].items():
            content["gloss"].setdefault(w,info)
            lexicon.setdefault(w,info)
        for w,info in data["parts"].items():
            parts.setdefault(w,info)
        context=set(data.get("contextWords",[]))
        if context:
            groups=[set(data.get(k,[])) for k in ("newWords","reviewWords","contextWords")]
            if set.union(*groups)!=set(words) or sum(map(len,groups))!=len(words):
                raise ValueError(f"Classificação lexical inconsistente: {data['id']}")
        lesson={"id":data["id"],"lvl":first["lvl"],"mod":1,"phase":first["phase"],
                "t":data["title"],"goal":data["goal"],"new":[w for w in words if w not in context],
                "ph":[[[w for w,_ in p["tokens"]],p["p"],p["pt"]] for p in data["phrases"].values()],
                "added":True,"pilot":data}
        lessons.append(lesson)
    content["lessons"][0:0]=lessons
    next(m for m in content["modules"] if m["n"]==1)["ids"][0:0]=[l["id"] for l in lessons]
    content["pilotLexicon"]=lexicon
    content["pilotParts"]=parts
    return content
