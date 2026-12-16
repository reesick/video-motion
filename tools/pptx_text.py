"""Dump the text of every slide in a .pptx (read-only).  python tools/pptx_text.py deck.pptx"""
import re
import sys
import zipfile

z = zipfile.ZipFile(sys.argv[1])
slides = sorted((n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)), key=lambda n: int(re.findall(r"\d+", n)[-1]))
media = [n for n in z.namelist() if n.startswith("ppt/media/")]
for n in slides:
    xml = z.read(n).decode("utf8", "ignore")
    paras = [" ".join(re.findall(r"<a:t>([^<]*)</a:t>", p)) for p in re.findall(r"<a:p>.*?</a:p>", xml, re.S)]
    print(f"--- {n.split('/')[-1]}")
    print("\n".join(p for p in paras if p.strip()))
print(f"--- {len(slides)} slides, {len(media)} media files")
