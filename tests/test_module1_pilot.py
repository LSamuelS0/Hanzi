"""Validação de conteúdo e integração. Execute: python -m unittest discover -s tests."""
import json, sys, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from integrate_module1 import integrate_module1, load_lessons

class Pilot(unittest.TestCase):
    def setUp(self):
        self.original = json.loads((ROOT/"src/ctest.json").read_text())
        self.oldids = [l["id"] for l in self.original["lessons"]]
        self.c = integrate_module1(self.original)
        self.l = self.c["lessons"][0]
        self.d = self.l["pilot"]
    def test_ids(self):
        self.assertEqual([l["id"] for l in self.c["lessons"]][len(load_lessons()):], self.oldids)
        self.assertEqual(self.l["id"],80)
        self.assertEqual(self.c["modules"][0]["ids"][0],80)
    def test_blocks(self):
        seen=set()
        for b in self.d["blocks"]:
            self.assertTrue(3<=len(b["words"])<=5)
            seen.update(b["words"])
            self.assertEqual(b["identify"]["word"] in seen,True)
            self.assertTrue(0<=b["identify"]["correct"]<len(b["identify"]["options"]))
            q=b["listen"]; self.assertTrue(0<=q["correct"]<len(q["options"]))
            sound=q["audioWord"] if "audioWord" in q else "".join(w for w,p in self.d["phrases"][q["audioPhrase"]]["tokens"] if p)
            opt=q["options"][q["correct"]]
            self.assertEqual(sound,"".join(opt) if isinstance(opt,list) else opt)
            self.assertTrue(b["build"] in self.d["phrases"])
            for ph in b["examples"]+[b["build"]]:
                self.assertTrue(all(w in seen for w,p in self.d["phrases"][ph]["tokens"] if p))
            self.assertEqual({x["correct"] for x in b["compare"]},{True,False})
            for item in b["compare"]:
                a=self.d["phrases"][item["audio"]]["tokens"];t=self.d["phrases"][item["text"]]["tokens"]
                self.assertEqual(a==t,item["correct"])
                self.assertTrue(all(w in seen for w,p in a+t if p))
    def test_lexical_data(self):
        for w,info in self.d["words"].items():
            self.assertTrue(all(info))
            if len(w)>1:
                self.assertEqual("".join(c[0] for c in self.d["parts"][w]),w)
        self.assertTrue(2<=len(self.d["characters"])<=3)
        self.assertEqual({x["role"] for x in self.d["dialogue"]},{"A","B"})
    def test_generated_app(self):
        h=(ROOT/"index.html").read_text()
        self.assertIn("Pedir ajuda e agradecer",h)
        self.assertIn("function gradeReview",h)
        self.assertIn("function gradeUnit",h)
        self.assertNotIn("function grade(",h)
        self.assertIn("function pilotUnits",h)
        self.assertNotIn("/*MODULE1_PILOT*/",h)
if __name__=="__main__":unittest.main()
