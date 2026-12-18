import base64, io, struct, unittest, wave
from inspect_voice_sample import inspect_sample

class Inspector(unittest.TestCase):
    def test_synthetic_wav(self):
        b=io.BytesIO()
        with wave.open(b,"wb") as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000)
            w.writeframes(struct.pack("<hhhh",0,1000,-1000,32767)*400)
        d={"schema":"hanzi-voice-audit/1","audio":{"encoding":"base64","mimeType":"audio/wav","sampleCount":1600,"wavBase64":base64.b64encode(b.getvalue()).decode()},"target":{},"capture":{},"quality":{},"analysis":{"tones":[]}}
        r,raw=inspect_sample(d)
        self.assertEqual(raw,b.getvalue())
        self.assertEqual(r["recomputed_from_wav"]["duration_ms"],100)
        self.assertEqual(r["recomputed_from_wav"]["clipped_samples"],400)
        d["audio"]["sampleCount"]=1601
        with self.assertRaises(ValueError):inspect_sample(d)
