"""Search Wikimedia Commons and download freely licensed candidate photos (1600 px thumbs) + a credits file.
usage: commons_fetch.py <out_dir> <tag> "<query>" [limit]
Writes <out_dir>/<tag>_NN.jpg and appends one line per file to <out_dir>/CREDITS.tsv
(file, title, license, artist, page url)."""
import json, os, re, sys, urllib.parse, urllib.request

out, tag, query = sys.argv[1], sys.argv[2], sys.argv[3]
limit = int(sys.argv[4]) if len(sys.argv) > 4 else 8
os.makedirs(out, exist_ok=True)
UA = {'User-Agent': 'IndradhanuExplainer/1.0 (video research; contact: local)'}
OK = re.compile(r'public domain|^cc0|^cc by(-sa)?( \d\.\d)?', re.I)

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

api = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
    'action': 'query', 'generator': 'search', 'gsrsearch': query + ' filetype:bitmap', 'gsrnamespace': 6,
    'gsrlimit': 30, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 1600,
    'iiextmetadatafilter': 'LicenseShortName|Artist', 'format': 'json'})
pages = json.loads(get(api)).get('query', {}).get('pages', {})
n = 0
with open(os.path.join(out, 'CREDITS.tsv'), 'a', encoding='utf-8') as cr:
    for p in sorted(pages.values(), key=lambda p: p.get('index', 0)):
        ii = (p.get('imageinfo') or [{}])[0]
        md = ii.get('extmetadata', {})
        lic = md.get('LicenseShortName', {}).get('value', '')
        if not OK.search(lic.strip()) or ii.get('width', 0) < 1000:
            continue
        artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()
        n += 1
        fn = f'{tag}_{n:02d}.jpg'
        try:
            data = get(ii['thumburl'])
        except Exception as e:
            print('skip', p['title'], e); n -= 1; continue
        open(os.path.join(out, fn), 'wb').write(data)
        cr.write('\t'.join([fn, p['title'], lic, artist, ii.get('descriptionurl', '')]) + '\n')
        print(fn, '|', p['title'][:90], '|', lic)
        if n >= limit:
            break
