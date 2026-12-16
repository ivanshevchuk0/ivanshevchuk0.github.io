"""Snapshot the current sitemap before Pages deploys, then notify on HTML changes."""
import hashlib
import json
import sys
import time
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree

HOST = 'ivanshevchuk.dev'
BASE = 'https://' + HOST + '/'
KEY = 'c09920b36d8847aa05d9a21cd28ad364'


def read(url):
    with urlopen(url + '?check=' + str(time.time_ns()), timeout=15) as response:
        return response.read()


def snapshot():
    tree = ElementTree.fromstring(read(BASE + 'sitemap-0.xml'))
    urls = [e.text for e in tree.findall('./{*}url/{*}loc')]
    if BASE not in urls or any(not u.startswith(BASE) for u in urls):
        raise ValueError('Unexpected production sitemap')
    return {u: hashlib.sha256(read(u)).hexdigest() for u in urls}


def changed(before, after):
    return sorted(u for u in before.keys() | after.keys() if before.get(u) != after.get(u))


def notify(urls):
    if not urls:
        print('No changed pages')
        return
    if read(BASE + KEY + '.txt').decode().strip() != KEY:
        raise ValueError('IndexNow verification file mismatch')
    body = json.dumps(dict(host=HOST, key=KEY, urlList=urls)).encode()
    request = Request('https://api.indexnow.org/indexnow', body, {'Content-Type': 'application/json'})
    with urlopen(request, timeout=30) as response:
        print('IndexNow', response.status, urls)
        if response.status not in (200, 202):
            raise RuntimeError('Unexpected IndexNow response')


if __name__ == '__main__':
    state = Path(sys.argv[2])
    if sys.argv[1] == 'before':
        state.write_text(json.dumps(snapshot()))
    elif sys.argv[1] == 'after':
        notify(changed(json.loads(state.read_text()), snapshot()))
