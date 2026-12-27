#!/usr/bin/env python3
"""Offline review-only structural validator. No network or audio."""
import csv, json, pathlib, unicodedata, xml.etree.ElementTree as ET
P=pathlib.Path(__file__).resolve().parent
R=P.parents[2]
N={"p":"http://www.w3.org/2005/01/pronunciation-lexicon"}
def rules(path):
    root=ET.parse(path).getroot()
    assert root.tag=="{"+N["p"]+"}lexicon"
    return [(e.findtext("p:grapheme",namespaces=N),e.findtext("p:alias",namespaces=N)) for e in root.findall("p:lexeme",N)]
def nfc(s): return unicodedata.normalize("NFC",s)
m=json.loads((P/"manifest.json").read_text())
old=rules(R/m["base"]["path"])
assert len(old)==m["counts"]["base"] and len({nfc(k) for k,v in old})==len(old)
seen={nfc(k) for k,v in old}
new=[]
for table in sorted(P.glob("source-rules-*.tsv")):
    with table.open(encoding="utf-8",newline="") as h:
        rows=list(csv.DictReader(h,delimiter="\t"))
    tag=table.stem.rsplit("-",1)[1]
    expected=[(r["grapheme"],r["alias"]) for r in rows]
    assert rules(P/f"candidate-ar-{tag}.pls")==expected
    for r in rows:
        k,v=r["grapheme"],r["alias"]
        assert k==nfc(k) and v==nfc(v) and k not in seen and k and v
        assert r["source_path"] in m["source"]["files"] and int(r["source_line"])>1
        assert r["transliteration"] in {"DMG-derived","digraph-derived"}
        assert r["quran_index_spelling_match"] in {"0","1"}
        seen.add(k); new.append(v)
assert len(new)==m["counts"]["additional"]
assert len(set(new))==m["counts"]["distinctVocalizedTargets"]
assert len(seen)==m["counts"]["total"]
print(json.dumps({"base":len(old),"newReviewRules":len(new),"total":len(seen),"status":"structural-pass-only"},ensure_ascii=False))
