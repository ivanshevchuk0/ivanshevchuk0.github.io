"""Check public URLs and canonical identity without submitting search queries."""
import json
from urllib.request import urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree
from html.parser import HTMLParser

BASE = 'https://ivanshevchuk.dev/'

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.graph = []
        self.ld = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'link' and values.get('rel') == 'canonical':
            self.canonical = values.get('href')
        if tag == 'meta' and values.get('name') == 'robots':
            assert 'noindex' not in values['content']
        if tag == 'script':
            self.ld = values.get('type') == 'application/ld+json'

    def handle_endtag(self, tag):
        if tag == 'script':
            self.ld = False

    def handle_data(self, data):
        if self.ld:
            self.graph = json.loads(data)['@graph']

def get(url):
    assert url.startswith(BASE)
    with urlopen(url, timeout=20) as response:
        assert response.status == 200 and response.url == url
        assert 'noindex' not in response.headers.get('X-Robots-Tag', '').lower()
        return response.read().decode()

def locations(url):
    return [node.text for node in ElementTree.fromstring(get(url)).findall('.//{*}loc')]

assert BASE+'sitemap.xml' in get(BASE+'robots.txt')
urls = [url for sitemap in locations(BASE+'sitemap.xml') for url in locations(sitemap)]
assert BASE in urls and BASE+'about/' in urls
for url in urls:
    parser = Head()
    parser.feed(get(url))
    assert parser.canonical == url, url
    if url != BASE+'work/':
        person = next(obj for obj in parser.graph if obj['@type'] == 'Person')
        assert person['@id'] == BASE+'#ivan'
        assert 'https://ivanshevchuk0.github.io/#ivan' in person['sameAs']
        assert person['url'] == BASE
        assert person['alternateName'] == ['Іван Шевчук']
        assert 'https://github.com/ivanshevchuk0' in person['sameAs']
        assert 'https://www.linkedin.com/in/ivan-shevchuk-7b3484342/' in person['sameAs']
    print('200', url)
try:
    get(BASE+'missing-page-status-check/')
except HTTPError as error:
    assert error.code == 404
else:
    raise RuntimeError('Expected HTTP 404')

# Check HTTPS certificates and the first redirect status as well as the final path.
from urllib.request import HTTPRedirectHandler, build_opener

class PermanentRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # GitHub's legacy redirect can pass through the custom domain's HTTP
        # endpoint. The caller still requires the exact HTTPS destination.
        if code not in (301, 308) or not newurl.startswith((BASE, 'http://ivanshevchuk.dev/')):
            raise RuntimeError(f'Unexpected redirect from {req.full_url} to {newurl} ({code})')
        return super().redirect_request(req, fp, code, msg, headers, newurl)

opener = build_opener(PermanentRedirects())
for prefix in ['https://ivanshevchuk0.github.io/', 'https://www.ivanshevchuk.dev/', 'http://ivanshevchuk.dev/']:
    for path in ['', 'projects/visionlab/']:
        with opener.open(prefix + path, timeout=20) as response:
            assert response.url == BASE + path and response.status == 200, (
                f'{prefix + path} ended at {response.url} ({response.status})'
            )
            print('Permanent redirect', prefix + path, '→', response.url)
