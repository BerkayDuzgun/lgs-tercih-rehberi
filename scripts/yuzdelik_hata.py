"""Yüzdelik eğrisinin (public/data/yuzdelik-2026.json) hata payını birini-dışarıda-bırak yöntemiyle ölçer ve dosyaya "hata" alanı yazar.

Her iç tablo noktası sırayla çıkarılır, kalan noktalarla src/lib/hesap.ts'deki aynı tekdüze kübik Hermite
(Fritsch–Butland) eğrisi kurulur, çıkarılan noktadaki tahmin hatası ölçülür. Bir aralığın hata payı, iki ucundaki
noktaların ölçülen hatalarının büyüğüdür (uç noktalar: komşusununki); en az 0,05 dilim.
Çıktı: hata = [[altPuan, ustPuan, ±yüzdelik], ...] (puana göre artan). Arayüz sonucu "≈ %X (yaklaşık %X−h – %X+h)" gösterir.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / "public/data/yuzdelik-2026.json"
EN_AZ = 0.05


def egri(N):
    N = sorted(N)
    H = [N[i + 1][0] - N[i][0] for i in range(len(N) - 1)]
    E = [(N[i + 1][1] - N[i][1]) / H[i] for i in range(len(H))]
    M = []
    for i in range(len(N)):
        a = E[i - 1] if i > 0 else None
        b = E[i] if i < len(E) else None
        if a is None or b is None:
            M.append(b if a is None else a)
        elif a * b <= 0:
            M.append(0)
        else:
            h0, h1 = H[i - 1], H[i]
            w1, w2 = 2 * h1 + h0, h1 + 2 * h0
            M.append((w1 + w2) / (w1 / a + w2 / b))

    def f(x):
        i = max(0, min(len(N) - 2, next(k for k, n in enumerate(N) if n[0] >= x) - 1))
        h = H[i]; t = (x - N[i][0]) / h; t2 = t * t; t3 = t2 * t
        return (2 * t3 - 3 * t2 + 1) * N[i][1] + (t3 - 2 * t2 + t) * h * M[i] + (3 * t2 - 2 * t3) * N[i + 1][1] + (t3 - t2) * h * M[i + 1]
    return f


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    y = json.loads(F.read_text("utf-8"))
    P = sorted(tuple(p) for p in y["noktalar"])
    loo = [None] * len(P)
    for k in range(1, len(P) - 1):
        loo[k] = abs(egri(P[:k] + P[k + 1:])(P[k][0]) - P[k][1])
    loo[0], loo[-1] = loo[1], loo[-2]
    hata = [[P[i][0], P[i + 1][0], round(max(EN_AZ, loo[i], loo[i + 1]), 2)] for i in range(len(P) - 1)]
    y["hata"] = hata
    y["hataYontemi"] = "Birini dışarıda bırakarak ölçülen eğri hatası (scripts/yuzdelik_hata.py)"
    F.write_text(json.dumps(y, ensure_ascii=False, separators=(",", ":")), "utf-8")
    for a, b, h in hata:
        print(f"{a:7.2f}–{b:7.2f}  ±{h}")


if __name__ == "__main__":
    main()
