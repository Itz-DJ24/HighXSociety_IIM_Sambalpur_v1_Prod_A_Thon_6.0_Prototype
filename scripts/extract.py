import re, os, sys, json
src, dst = sys.argv[1], sys.argv[2]
meta = {}
for f in sorted(os.listdir(src)):
    if not f.endswith('.dc.html'): continue
    name = f[:-8]
    s = open(os.path.join(src, f), encoding='utf-8').read()
    body = s.split('</helmet>',1)[1].split('</x-dc>',1)[0].strip()
    body = re.sub(r'href="([A-Za-z]+)\.dc\.html"', r'href="#/\1"', body)
    title = re.search(r'<title>(.*?)</title>', s).group(1)
    meta[name] = {"phone": 'width: 390px' in body[:200], "title": title}
    open(os.path.join(dst, name + '.html'), 'w', encoding='utf-8').write(body + '\n')
json.dump(meta, open(os.path.join(dst, 'meta.json'), 'w'), indent=1)
print(json.dumps(meta, indent=0))
