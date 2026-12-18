"""Prefer the same origin for notes and badges on successive launches."""
import sys
import webbrowser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path

from serve_site import PreviewHandler


def main():
    directory = Path(__file__).resolve().parent / "site"
    if not (directory / "index.html").is_file():
        sys.exit("Missing site/index.html beside this launcher.")
    handler = partial(PreviewHandler, directory=str(directory))
    try:
        httpd = ThreadingHTTPServer(("127.0.0.1", 8879), handler)
    except OSError:
        print("Port 8879 is busy. A temporary address has separate browser history.")
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    with httpd as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Silicon Studio - Pattern Matching 06\n{url}\nKeep this window open. Press Ctrl+C to stop.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
