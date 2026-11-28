#!/usr/bin/env python3
"""Local dev server for Grace's Cinderella Story.

Usage: python3 tools/serve.py [--open] [--ipad] [port]

--open  play on this Mac (opens the browser)
--ipad  also let an iPad on the same home Wi-Fi open the game; prints the address to type into Safari
"""
import argparse
import errno
import hashlib
import http.client
import http.server
import os
import socket
import tempfile
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = '127.0.0.1'
DEFAULT_PORT = 8768
ALTERNATES = range(18778, 18788)
IDENTITY_PATH = '/.well-known/cinderella-story-v5'
IDENTITY = ('cinderella-story-v5:' + hashlib.sha256(os.fsencode(ROOT)).hexdigest()).encode()
device_key = hashlib.sha256(socket.gethostname().encode()).hexdigest()[:12]
PORT_HINT = ROOT / ('.preview-port-' + device_key)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        path = self.path.split('?', 1)[0].split('#', 1)[0]
        if path == IDENTITY_PATH:
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Content-Length', str(len(IDENTITY)))
            self.end_headers()
            self.wfile.write(IDENTITY)
            return
        super().do_GET()

    def log_message(self, fmt, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True
    allow_reuse_address = True


def lan_address():
    """This Mac's address on the home network, or None."""
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(('192.0.2.1', 9))   # no data is sent; this only asks the system which interface it would use
        return probe.getsockname()[0]
    except OSError:
        return None
    finally:
        probe.close()


def same_game(port):
    connection = http.client.HTTPConnection(HOST, port, timeout=1)
    try:
        connection.request('GET', IDENTITY_PATH)
        response = connection.getresponse()
        return response.status == 200 and response.read(len(IDENTITY) + 1) == IDENTITY
    except (OSError, http.client.HTTPException):
        return False
    finally:
        connection.close()


def preview_ports(preferred, hint):
    candidates = [preferred, *ALTERNATES]
    try:
        previous = int(hint.read_text().strip())
        if previous in candidates:
            candidates.insert(0, previous)
    except (OSError, ValueError):
        pass
    return list(dict.fromkeys(candidates))


def preview_server(ports, bind=HOST):
    for port in ports:
        try:
            return Server((bind, port), Handler), port
        except OSError as error:
            if error.errno != errno.EADDRINUSE:
                raise
            if same_game(port):
                return None, port
    raise SystemExit('Could not find a free local preview port.')


def remember_port(port, hint):
    try:
        with tempfile.NamedTemporaryFile(mode='w', dir=hint.parent, delete=False) as temp:
            temp.write(str(port))
        os.replace(temp.name, hint)
    except OSError:
        return


def main():
    parser = argparse.ArgumentParser(description="Play Grace's Cinderella Story on this Mac.")
    parser.add_argument('port', nargs='?', default=DEFAULT_PORT, type=int)
    parser.add_argument('--play', action='store_true', help='find or reuse the local game')
    parser.add_argument('--open', action='store_true', help='also open it in the browser')
    parser.add_argument('--ipad', action='store_true', help='let devices on the same Wi-Fi open the game')
    args = parser.parse_args()
    Handler.protocol_version = 'HTTP/1.1'
    if args.ipad:
        args.play = True
    if args.play or args.open:
        server, port = preview_server(preview_ports(args.port, PORT_HINT), '0.0.0.0' if args.ipad else HOST)
        remember_port(port, PORT_HINT)
    else:
        server = Server((HOST, args.port), Handler)
        port = server.server_port
    url = f'http://{HOST}:{port}/'
    print(f"Grace's Cinderella Story on this Mac: {url}", flush=True)
    if args.ipad:
        ip = lan_address()
        if server is None:
            print('The game is already running from another window. Close that window first, then open this launcher again.', flush=True)
        elif ip:
            print(f'On the iPad, open Safari and type:  http://{ip}:{port}/', flush=True)
            print('Both devices must be on the same Wi-Fi. Keep this window open and the Mac awake while she plays.', flush=True)
        else:
            print('Could not find this Mac on a Wi-Fi network. Connect to Wi-Fi and open this launcher again.', flush=True)
    if args.open:
        webbrowser.open(url)
    if server is None:
        return
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
