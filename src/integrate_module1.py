"""Integra o piloto sem alterar IDs ou dados históricos de ctest.json."""
import json
from pathlib import Path

def integrate_module1(content):
    data = json.loads(Path(__file__).with_name("module1_pilot.json").read_text(encoding="utf-8"))
    first = next(l for l in content["lessons"] if l["mod"] == 1)
    if any(l["id"] == data["id"] for l in content["lessons"]):
        raise ValueError("ID do piloto já em uso")
    words = list(data["words"])
    assert [w for b in data["blocks"] for w in b["words"]] == words
    for p in data["phrases"].values():
        for w, py in p["tokens"]:
            assert not py or w in data["words"], w
    # O glossário legado é preservado; o piloto usa definições próprias.
    for w, info in data["words"].items():
        content["gloss"].setdefault(w, info)
    lesson = {"id":data["id"],"lvl":first["lvl"],"mod":1,"phase":first["phase"],
              "t":data["title"],"goal":data["goal"],"new":words,
              "ph":[[[w for w,_ in p["tokens"]],p["p"],p["pt"]] for p in data["phrases"].values()],
              "added":True,"pilot":data}
    content["lessons"].insert(0,lesson)
    next(m for m in content["modules"] if m["n"]==1)["ids"].insert(0,data["id"])
    content["pilotLexicon"]=data["words"]
    content["pilotParts"]=data["parts"]
    return content
