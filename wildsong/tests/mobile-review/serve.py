import http.server,sys,os
from functools import partial
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_head(self):
  # Worktree mtimes are unrelated to release order; an older candidate
  # mtime must never return 304 for a different deployed file.
  if 'If-Modified-Since' in self.headers: del self.headers['If-Modified-Since']
  return super().send_head()
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),partial(H,directory=sys.argv[2])).serve_forever()
