"""Preview server for the design boards: python design/serve.py  ->  http://127.0.0.1:5178
Same as `python -m http.server`, but with a longer waiting line. The default holds only 5 requests, so a
page with many pictures and fonts lost some of them. Only this computer can reach it."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # always check for a newer file
        super().end_headers()


if __name__ == "__main__":
    Server(("127.0.0.1", 5178), partial(Handler, directory=str(Path(__file__).parent))).serve_forever()
