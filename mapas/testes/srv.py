import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'
import http.server,functools
http.server.ThreadingHTTPServer(('',8124),functools.partial(http.server.SimpleHTTPRequestHandler,directory=RAIZ+'jogo/')).serve_forever()
