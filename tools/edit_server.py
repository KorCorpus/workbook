"""워크북을 열고, 화면에서 고친 문구를 index.html에 저장한다. 이 컴퓨터에서만 접속된다."""
import json, re, threading, time, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent   # 워크북 폴더
PAGE, LOG, PORT = HERE / 'index.html', HERE / 'edits' / 'history.jsonl', 8917
MEMO = HERE / 'edits' / 'memos.json'
MEMO.parent.mkdir(exist_ok=True)
HOSTS, lock, past = {f'127.0.0.1:{PORT}'}, threading.Lock(), []


def apply(text, changes, titles):
    for c in changes:
        if text.count(c['before']) != 1:
            raise ValueError('파일이 바뀌었습니다. 새로고침 후 다시 수정해 주세요.')
        text = text.replace(c['before'], c['after'])
    for old, new in titles:
        for key in ('title', 'group'):
            text = text.replace(f'data-{key}="{old}"', f'data-{key}="{new}"')
    return text


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *a): pass

    def reply(self, code, text):
        data = text.encode()
        self.send_response(code); self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)

    def do_POST(self):
        # 다른 웹 페이지가 이 서버로 저장을 요청하지 못하게 한다
        if self.headers.get('Host') not in HOSTS or self.headers.get('Origin') not in {f'http://{h}' for h in HOSTS}:
            return self.reply(403, '허용되지 않은 요청입니다.')
        body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or '{}')
        with lock:
            if self.path == '/memo':
                memos = json.loads(MEMO.read_text()) if MEMO.exists() else {}
                if body['memo']: memos[body['id']] = body['memo']
                else: memos.pop(body['id'], None)
                tmp = MEMO.with_suffix('.tmp'); tmp.write_text(json.dumps(memos, ensure_ascii=False, indent=1)); tmp.replace(MEMO)
                return self.reply(200, '저장 완료')
            now = PAGE.read_text()
            if self.path == '/undo':
                if not past: return self.reply(409, '되돌릴 내용이 없습니다.')
                if past[-1][1] != now: return self.reply(409, '파일이 바뀌어 되돌릴 수 없습니다.')
                new, entry = past.pop()[0], {'undo': True}
            elif self.path == '/save':
                try: new = apply(now, body['changes'], [[re.sub(r'["<>]', '', x) for x in t] for t in body['titles']])
                except ValueError as e: return self.reply(409, str(e))
                past.append((now, new)); del past[:-50]; entry = body
            else: return self.reply(404, '')
            tmp = PAGE.with_suffix('.tmp'); tmp.write_text(new); tmp.replace(PAGE)
            with LOG.open('a') as f: f.write(json.dumps({'time': time.strftime('%Y-%m-%d %H:%M:%S'), **entry}, ensure_ascii=False) + '\n')
        self.reply(200, '저장 완료')


if __name__ == '__main__':
    import sys
    try: server = ThreadingHTTPServer(('127.0.0.1', PORT), partial(Handler, directory=str(HERE)))
    except OSError: server = None   # 이미 켜져 있다
    if '--quiet' not in sys.argv: webbrowser.open(f'http://127.0.0.1:{PORT}/index.html')
    if server: print('워크북 수정 중입니다. 끝나면 이 창을 닫으세요.'); server.serve_forever()
