"""Inspect a voluntarily shared Hanzi voice audit JSON locally.
Never commit sample files or output containing personal speech.
Usage: python tests/inspect_voice_sample.py /private/sample.json [--wav /private/sample.wav]
No network, no dependencies. Does not judge pronunciation.
"""
import argparse
import base64
import io
import json
import math
import struct
import wave
from pathlib import Path


def inspect_sample(data):
    if data.get("schema") != "hanzi-voice-audit/1":
        raise ValueError("Formato de amostra não reconhecido.")
    audio = data["audio"]
    if audio["encoding"] != "base64" or audio["mimeType"] != "audio/wav":
        raise ValueError("Áudio não é WAV em base64.")
    raw = base64.b64decode(audio["wavBase64"], validate=True)
    with wave.open(io.BytesIO(raw), "rb") as f:
        channels, width, rate, count = f.getnchannels(), f.getsampwidth(), f.getframerate(), f.getnframes()
        if (channels, width, rate) != (1, 2, 16000) or count > 16000 * 120:
            raise ValueError("Formato de gravação ou duração fora do esperado.")
        if count != audio["sampleCount"]:
            raise ValueError("Contagem de amostras divergente.")
        frames = f.readframes(count)
    if len(frames) != count * 2 or not count:
        raise ValueError("Arquivo vazio ou truncado.")
    values = [x[0] / 32767 for x in struct.iter_unpack("<h", frames)]
    peak = max(map(abs, values))
    rms = math.sqrt(sum(v*v for v in values)/count)
    clipped = sum(abs(v) >= .99 for v in values)
    report = {
        "schema": data["schema"], "target": data["target"],
        "capture": data["capture"], "reported_quality": data["quality"],
        "recomputed_from_wav": {"duration_ms": 1000*count/rate, "peak": peak, "rms": rms,
                                "clipped_samples": clipped, "clipped_fraction": clipped/count},
        "reported_tone_indications": data["analysis"]["tones"],
        "limit": "Métricas de sinal e curva tonal não comprovam pronúncia nem palavras. Não há avaliação independente de fala neste utilitário."
    }
    return report, raw


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sample", type=Path)
    parser.add_argument("--wav", type=Path, help="Extrair WAV para um caminho privado; não sobrescreve arquivos.")
    args = parser.parse_args()
    if args.sample.stat().st_size > 16*1024*1024:
        parser.error("Amostra muito grande.")
    report, raw = inspect_sample(json.loads(args.sample.read_text(encoding="utf-8")))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.wav:
        with args.wav.open("xb") as f:
            f.write(raw)
