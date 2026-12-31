import http.server,os,functools
os.chdir('/home/claude/g')
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(s,*a): pass
H.extensions_map.update({'.js':'text/javascript','.json':'application/json'})
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
