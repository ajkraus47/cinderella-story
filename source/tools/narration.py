#!/usr/bin/env python3
"""Record narrator lines for Grace's Cinderella Story with the local voice model, then rebuild the game.

Voice: Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16, preset a, seed 1247 (settings live in ~/grace-voice/voice-config.json).
Only lines that have no recording, or whose words changed since they were recorded, are rendered.
Nothing is deleted: a recording that gets replaced is first copied to audio/archive/<time>/.

Usage:
  python3 tools/narration.py                 record what is missing or changed, then build
  python3 tools/narration.py --only c1_start record just these ids (for a listening sample)
  python3 tools/narration.py --check         list what is missing or stale, record nothing
"""
import argparse, datetime, hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / 'docs' / 'narration-script.json'
AUDIO = ROOT / 'audio'
MANIFEST = AUDIO / 'manifest.json'
VOICE_DIR = Path.home() / 'grace-voice'
VOICE_PY = VOICE_DIR / 'venv' / 'bin' / 'python'
RENDER = VOICE_DIR / 'render_voice.py'
PRESET = 'a'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def status(lines, manifest):
    todo = []
    for item in lines:
        mp3 = AUDIO / (item['id'] + '.mp3')
        prev = manifest.get(item['id'])
        if mp3.exists() and prev and prev.get('text') == item['text'] and prev.get('sha256') == sha(mp3):
            continue
        todo.append(item)
    return todo


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--only', nargs='*', help='record just these line ids')
    ap.add_argument('--check', action='store_true', help='report only')
    args = ap.parse_args()
    lines = json.loads(SCRIPT.read_text(encoding='utf-8'))
    AUDIO.mkdir(exist_ok=True)
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8')) if MANIFEST.exists() else {}
    todo = status(lines, manifest)
    if args.only:
        wanted = set(args.only)
        unknown = wanted - {l['id'] for l in lines}
        if unknown:
            sys.exit('Unknown line ids: ' + ', '.join(sorted(unknown)))
        todo = [l for l in lines if l['id'] in wanted]
    print(f"{len(lines)} lines in the script; {len(todo)} to record: " + ', '.join(l['id'] for l in todo))
    if args.check:
        return
    if todo:
        if not VOICE_PY.exists() or not RENDER.exists():
            sys.exit(f'The voice model was not found at {VOICE_DIR}. Nothing was recorded.')
        with tempfile.TemporaryDirectory(prefix='cinderella-voice-') as tmp:
            tmp = Path(tmp)
            batch, out = tmp / 'batch.json', tmp / 'out'
            batch.write_text(json.dumps([{'id': l['id'], 'text': l['text']} for l in todo], indent=1, ensure_ascii=False), encoding='utf-8')
            subprocess.run([str(VOICE_PY), str(RENDER), '--script', str(batch), '--out', str(out), '--preset', PRESET], check=True)
            stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
            for l in todo:
                src, dst = out / (l['id'] + '.mp3'), AUDIO / (l['id'] + '.mp3')
                if not src.exists():
                    sys.exit('The voice model did not produce ' + l['id'])
                if dst.exists():
                    keep = AUDIO / 'archive' / stamp
                    keep.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(dst, keep / dst.name)
                shutil.copy2(src, dst)
                manifest[l['id']] = {'text': l['text'], 'sha256': sha(dst), 'bytes': dst.stat().st_size,
                                     'model': 'Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16', 'preset': PRESET, 'seed': 1247,
                                     'recorded': stamp, 'listenedByAaron': False}
                MANIFEST.write_text(json.dumps(manifest, indent=1, ensure_ascii=False), encoding='utf-8')
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'build.py')], check=True)


if __name__ == '__main__':
    main()
