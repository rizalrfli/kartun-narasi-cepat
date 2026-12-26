"""Server tiruan Gemini TTS untuk menguji buat_vo.ps1 tanpa key asli.
python3 alat/server_tiruan.py suara.wav [penuh]   ('penuh' = model 3.8 menjawab 429, jadi 3.1 yang dipakai)
Lalu: GEMINI_BASE=http://127.0.0.1:8799, key: AIza_uji_1234567890"""
import json, base64, sys
from http.server import *
wav = open(sys.argv[1], 'rb').read(); penuh = len(sys.argv) > 2
class H(BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def R(s, c, o):
        b = json.dumps(o).encode(); s.send_response(c); s.send_header('Content-Type', 'application/json; charset=UTF-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_POST(s):
        b = json.loads(s.rfile.read(int(s.headers['Content-Length']))); g = b['generationConfig']; p = b['contents'][0]['parts'][0]; v = g['speechConfig']['voiceConfig']; lama = '3.1' in s.path
        print('  >>', s.path, v, repr(p['text'][:50]), '| gaya:', p.get('speech_metadata', {}).get('style', '-')[:30], flush=True)
        if s.headers.get('x-goog-api-key') != 'AIza_uji_1234567890': return s.R(400, {'error': {'code': 400, 'message': 'API key not valid. Please pass a valid API key.', 'status': 'INVALID_ARGUMENT', 'details': [{'reason': 'API_KEY_INVALID'}]}})
        assert g['responseModalities'] == ['AUDIO'] and isinstance(b['contents'], list) and ('prebuiltVoiceConfig' in v if lama else 'voice' in v)
        if penuh and not lama: return s.R(429, {'error': {'code': 429, 'message': 'You exceeded your current quota', 'status': 'RESOURCE_EXHAUSTED'}})
        d = wav[44:] if lama else wav
        s.R(200, {'candidates': [{'content': {'parts': [{'inlineData': {'mimeType': 'audio/l16; rate=22050; channels=1' if lama else 'audio/wav', 'data': base64.b64encode(d).decode()}}]}}]})
HTTPServer(('127.0.0.1', 8799), H).serve_forever()
