"""Integra as novas lições de M1 mantendo IDs e dados históricos de ctest.json."""
import json
from pathlib import Path

ROOT=Path(__file__).parent

def load_lessons():
    paths=[ROOT/"module1_pilot.json", *sorted(ROOT.glob("module1_lesson*.json"))]
    return [json.loads(p.read_text(encoding="utf-8")) for p in paths]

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
