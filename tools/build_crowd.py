"""Construit crowd.json : affluence habituelle par zone d'arrêt (open data IDFM, Licence ODbL).
Format : {"m": "jeu utilisé", "z": {"71264": ["J"*24, "S"*24, "D"*24]}}
Chaque profil = 24 caractères base36 (0 à z), relatifs au maximum de la station pour ce type de jour.
"""
import csv, io, json, sys, urllib.request, re

API = "https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/"
QUARTERS = ["4eme", "3eme", "2eme", "1er"]
CATS = {"JOHV": 0, "SAHV": 1, "DIJFP": 2}
B36 = "0123456789abcdefghijklmnopqrstuvwxyz"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Quai crowd builder"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def pick_dataset():
    found = []
    for q in QUARTERS:
        ds = "validations-reseau-ferre-profils-horaires-par-jour-type-%s-trimestre" % q
        try:
            meta = json.loads(get(API + ds))
        except Exception as e:  # noqa
            print("skip", ds, e)
            continue
        if meta.get("fields"):
            mod = ((meta.get("metas") or {}).get("default") or {}).get("modified") or ""
            found.append((mod, ds, meta))
    if not found:
        sys.exit("aucun jeu de données trouvé")
    found.sort(reverse=True)  # le plus récemment mis à jour
    return found[0][1], found[0][2]


def main():
    ds, meta = pick_dataset()
    names = [f["name"] for f in meta["fields"]]
    zf = next((n for n in ["ida", "id_refa_lda", "lda", "id_zdc", "id_refa_zdc"] if n in names), None) \
        or next(n for n in names if re.match(r"^id.*(lda|zdc|refa)|^ida", n, re.I))
    cf = next(n for n in names if re.search(r"cat_?jour", n, re.I))
    hf = next(n for n in names if re.match(r"^trnc", n, re.I))
    pf = next(n for n in names if re.match(r"^pourc", n, re.I))
    print("dataset", ds, "fields", zf, cf, hf, pf)
    raw = get(API + ds + "/exports/csv?delimiter=%3B&select=" + ",".join([zf, cf, hf, pf])).decode("utf-8-sig")
    acc = {}
    for row in csv.DictReader(io.StringIO(raw), delimiter=";"):
        cat = CATS.get((row.get(cf) or "").strip())
        m = re.match(r"\s*(\d+)", row.get(hf) or "")
        z = (row.get(zf) or "").strip()
        if cat is None or not m or not z:
            continue
        try:
            v = float((row.get(pf) or "0").replace(",", "."))
        except ValueError:
            continue
        h = int(m.group(1)) % 24
        acc.setdefault(z.split(".")[0], [[0.0] * 24 for _ in range(3)])[cat][h] += v
    out = {}
    for z, prof in acc.items():
        enc = []
        for p in prof:
            mx = max(p)
            enc.append("".join(B36[round(v / mx * 35)] for v in p) if mx > 0 else "")
        out[z] = enc
    with open("crowd.json", "w") as f:
        json.dump({"m": ds, "z": out}, f, separators=(",", ":"))
    print("zones", len(out))


if __name__ == "__main__":
    main()
