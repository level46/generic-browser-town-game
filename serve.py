"""Serves this folder at http://localhost:8060 (or the port given).

    python3 serve.py [port]

Same as `python3 -m http.server`, but that one queues only 5 connections and
drops the rest, and a browser asks for more files than that at once.
"""
import errno, functools, http.server, os, sys

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128

class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):      # hidden files stay hidden
        parts = os.path.relpath(self.translate_path(self.path), here).split(os.sep)
        if any(p.startswith('.') and p != '.' for p in parts):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

args = sys.argv[1:]
port = int(args[0]) if args else 8060
here = os.path.dirname(os.path.abspath(__file__))
try:
    server = Server(('127.0.0.1', port), functools.partial(Handler, directory=here))
except OSError as e:
    if e.errno != errno.EADDRINUSE:
        raise
    sys.exit(f'Port {port} is already in use. Generic Browser Town Game may already be running: try http://localhost:{port}/\n'
             f"To use another port: python3 serve.py {port + 1}")
print(f'Generic Browser Town Game: http://localhost:{port}/', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
