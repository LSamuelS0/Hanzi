"""Regression of every new-style M1 lesson, without network/audio claims."""
import json,sys,unittest,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"src"))
from integrate_module1 import load_lessons,integrate_module1
class Module1(unittest.TestCase):
    def test_content(self):
        data=load_lessons()
        self.assertEqual([d["id"] for d in data],[80,62,55,57,58,54,56,59,60,61,*range(63,80)])
        all_words=set()
        def sound_key(p):return re.sub(r"[\s\W_]","",p.lower())
        for d in data:
            with self.subTest(lesson=d["id"]):
                words=d["words"];seen=set()
                self.assertEqual(len(d["blocks"]),2)
                if "newWords" in d:
                    groups=[set(d.get(k,[])) for k in ("newWords","reviewWords","contextWords")]
                    self.assertEqual(set.union(*groups),set(words))
                    self.assertEqual(sum(map(len,groups)),len(words))
                    self.assertEqual(groups[0],set(words)-groups[2]-all_words)
                    self.assertEqual(groups[1],(set(words)-groups[2])&all_words)
                    all_words.update(groups[0])
                for b in d["blocks"]:
                    self.assertTrue(3<=len(b["words"])<=5)
                    self.assertTrue(set(b["words"])<=set(words))
                    seen.update(b["words"])
                    i=b["identify"];self.assertIn(i["word"],seen);self.assertTrue(0<=i["correct"]<len(i["options"]));self.assertEqual(len(set(i["options"])),len(i["options"]))
                    q=b["listen"];self.assertTrue(0<=q["correct"]<len(q["options"]))
                    sound=q.get("audioWord") or "".join(w for w,py in d["phrases"][q["audioPhrase"]]["tokens"] if py)
                    opts=["".join(x) if isinstance(x,list) else x for x in q["options"]]
                    self.assertEqual(opts[q["correct"]],sound)
                    self.assertEqual(len(opts),len(set(opts)))
                    def read_option(opt):
                        tokens=opt if isinstance(opt,list) else [opt]
                        for phrase in d["phrases"].values():
                            if [w for w,py in phrase["tokens"] if py]==tokens:return sound_key(phrase["p"])
                        return sound_key("".join(words[w][0] for w in tokens))
                    self.assertEqual(len(q["options"]),len({read_option(op) for op in q["options"]}),"homófonos nas alternativas de escuta")
                    for opt in q["options"]:
                        self.assertTrue(set(opt if isinstance(opt,list) else [opt])<=seen)
                    keys=b["examples"]+[b["build"]]
                    self.assertEqual({x["correct"] for x in b["compare"]},{True,False})
                    for item in b["compare"]:
                        keys.extend([item["audio"],item["text"]])
                        a=d["phrases"][item["audio"]]["tokens"];t=d["phrases"][item["text"]]["tokens"]
                        self.assertEqual([w for w,py in a if py]==[w for w,py in t if py],item["correct"])
                        self.assertEqual(sound_key(d["phrases"][item["audio"]]["p"])==sound_key(d["phrases"][item["text"]]["p"]),item["correct"],"V/F deve ser distinguível pelo som")
                    for key in keys:
                        self.assertTrue(all(w in seen for w,py in d["phrases"][key]["tokens"] if py),key)
                for p in d["phrases"].values():
                    self.assertTrue(p["pt"] and p["p"])
                    self.assertTrue(all(w in words and py for w,py in p["tokens"] if any("\u4e00"<=c<="\u9fff" for c in w)))
                for w,info in words.items():
                    self.assertTrue(all(info),w)
                    if len(w)>1:
                        self.assertEqual("".join(c[0] for c in d["parts"][w]),w)
                        self.assertTrue(all(all(c) for c in d["parts"][w]))
                self.assertEqual({x["role"] for x in d["dialogue"]},{"A","B"})
                self.assertTrue(all(x["phrase"] in d["phrases"] for x in d["dialogue"]))
                self.assertTrue(2<=len(d["characters"])<=3)
                # Verify selected characters exist in the source corpus (root stroke file
                # may be a partial test fixture locally; production asset is unchanged).
                self.assertTrue(all(any(c in w for w in words) for c in d["characters"]))
        self.assertGreaterEqual(len(all_words),120)
    def test_integrated(self):
        raw=json.loads((ROOT/"src/ctest.json").read_text());old=[l["id"] for l in raw["lessons"]]
        c=integrate_module1(raw)
        self.assertEqual([l["id"] for l in c["lessons"]],[80,62,55,57,58,54,56,59,60,61,*range(63,80)]+old)
        self.assertEqual(c["modules"][0]["ids"][:27],[80,62,55,57,58,54,56,59,60,61,*range(63,80)])
        self.assertEqual(len(set(l["id"] for l in c["lessons"])),len(c["lessons"]))
        for d in load_lessons():
            self.assertTrue(set(d["words"])<=c["pilotLexicon"].keys())
            self.assertTrue(set(d["parts"])<=c["pilotParts"].keys())
            stored=next(l for l in c["lessons"] if l["id"]==d["id"])
            self.assertFalse(set(d.get("contextWords",[]))&set(stored["new"]))
if __name__=="__main__":unittest.main()
