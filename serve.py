"""Local preview server that tells browsers (incl. iPhone Safari) never to reuse stale copies.
Run from this folder:  python3 serve.py   then open http://<this-mac's-ip>:5173 on any device on the same Wi-Fi."""
import http.server, functools, os, sys

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()

port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
root = os.path.dirname(os.path.abspath(__file__))
http.server.ThreadingHTTPServer(('', port), functools.partial(NoCache, directory=root)).serve_forever()
