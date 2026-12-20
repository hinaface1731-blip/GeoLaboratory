"""Serve only the GeoLab single-file build on the local loopback interface."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

class GeoLabHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path not in ('/', '/GeoLab.html'):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(page)

if __name__ == '__main__':
    page = Path(__file__).with_name('GeoLab.html').read_bytes()
    with ThreadingHTTPServer(('127.0.0.1', 8765), GeoLabHandler) as server:
        print('GeoLab  http://127.0.0.1:8765/#learn   Ctrl+C to exit', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
