"use client";
import { useEffect, useState } from "react";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import { MUAF_OLABILIR, bosMu, cevapCoz, cevapKodla, puanHesapla, yuzdelik, type Cevaplar, type Muaf } from "@/lib/hesap";
import { DENEME_SINIRI, denemeEkle, denemeSil, useDenemeler, type Deneme } from "@/lib/store";

/** Muafiyet adres/kayıt biçimi: "din,dil" alt kümesi; boşsa undefined */
export const muafYaz = (m: Muaf) => {
  const s = MUAF_OLABILIR.filter((k) => m[k]).join(",");
  return s || undefined;
};
export const muafOku = (s: string | null | undefined): Muaf => {
  const l = (s ?? "").split(",").map((x) => x.trim());
  return { ...(l.includes("din") ? { din: true } : {}), ...(l.includes("dil") ? { dil: true } : {}) };
};

const yuvarla = (n: number) => Math.round(n * 100) / 100;
const iki = (n: number) => String(n).padStart(2, "0");
/** Yerel saatle bugünün tarihi: YYYY-MM-DD */
export const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
/** "2026-12-21" → yerel tarih (UTC kaymasız) */
const tarih = (s: string) => { const [y, m, g] = s.split("-").map(Number); return new Date(y ?? 2026, (m ?? 1) - 1, g ?? 1); };
export const uzunTarih = (s: string) => tarih(s).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const kisaTarih = (s: string) => tarih(s).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
const isaretli = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${puanYaz(Math.abs(n))}`;
const muafMetni = (s: string) => s.split(",").map((k) => (k === "din" ? "din kültürü" : "yabancı dil")).join(", ");

/** Deneme takibi: netleri bu cihazda saklar, puanı küçük bir çizgi grafikle gösterir */
export function DenemeTakibi({ c, muaf, yukle }: { c: Cevaplar; muaf: Muaf; yukle: (c: Cevaplar, m: Muaf) => void }) {
  const denemeler = useDenemeler();
  const [ad, setAd] = useState<string | null>(null);
  const [gun, setGun] = useState("");
  const [mesaj, setMesaj] = useState("");
  // Bugünün tarihi yalnızca tarayıcıda bilinir (statik derlemede sabitlenmesin)
  useEffect(() => { setGun((g) => g || bugun()); }, []);
  const varsayilanAd = `Deneme ${denemeler.length + 1}`;
  const dolu = denemeler.length >= DENEME_SINIRI;
  const bos = bosMu(c);

  const kaydet = () => {
    if (bos || !gun) return;
    const isim = (ad ?? varsayilanAd).trim() || varsayilanAd;
    const kod = cevapKodla(c), m = muafYaz(muaf);
    const ayni = denemeler.find((x) => x.tarih === gun && x.kod === kod && (x.muaf ?? undefined) === m);
    if (ayni) return setMesaj(`Bu netler bu tarihle zaten kayıtlı: ${ayni.ad}.`);
    const ok = denemeEkle({ ad: isim, tarih: gun, kod, muaf: m, puan: yuvarla(puanHesapla(c, muaf)) });
    setMesaj(ok ? `${isim} kaydedildi.` : `En fazla ${DENEME_SINIRI} deneme saklanabilir. Yenisi için eski bir denemeyi sil.`);
    if (ok) setAd(null);
  };

  const yenidenEskiye = [...denemeler].reverse();

  return (
    <section aria-labelledby="deneme-baslik" className="kutu">
      <h2 id="deneme-baslik" className="text-xl font-semibold">Deneme takibi</h2>
      <p className="mt-1 text-[15px] text-soluk">Yukarıdaki netleri bir deneme olarak kaydet; puanının denemeden denemeye nasıl değiştiğini gör.</p>

      <form className="yazdirma mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); kaydet(); }}>
        <label className="block text-[15px] font-medium">Deneme adı
          <input className="giris mt-1" data-testid="deneme-ad" enterKeyHint="done" maxLength={60} value={ad ?? varsayilanAd} onChange={(e) => setAd(e.target.value)} />
        </label>
        <label className="block text-[15px] font-medium">Tarih
          <input type="date" className="giris sayi mt-1 focus:outline-2 focus:outline-offset-2 focus:outline-terra focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-terra" data-testid="deneme-tarih" value={gun} onChange={(e) => setGun(e.target.value)} />
        </label>
        <button type="submit" className="dugme-ana" data-testid="deneme-kaydet" disabled={bos || dolu || !gun}>Bu netleri kaydet</button>
      </form>
      <p aria-live="polite" data-testid="deneme-mesaj" className="yazdirma mt-2 min-h-6 text-[15px] text-soluk">
        {mesaj || (bos ? "Kaydetmek için önce doğru ve yanlış sayılarını gir." : dolu ? `En fazla ${DENEME_SINIRI} deneme saklanabilir. Yenisi için eski bir denemeyi sil.` : "")}
      </p>

      {denemeler.length === 0 ? (
        <p className="mt-2 text-[15px]">Henüz kayıtlı denemen yok.</p>
      ) : (
        <>
          {denemeler.length >= 2 ? <Grafik l={denemeler} /> : (
            <p className="mt-2 text-[15px]">Bir deneme daha kaydettiğinde puanının nasıl değiştiğini burada çizgiyle göreceksin.</p>
          )}
          <ul className="mt-4 divide-y divide-cizgi border-y border-cizgi" data-testid="deneme-listesi">
            {yenidenEskiye.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-medium break-words">{d.ad}</p>
                  <p className="text-sm text-soluk"><span className="sayi">{uzunTarih(d.tarih)}</span>{d.muaf ? ` · muaf: ${muafMetni(d.muaf)}` : ""}</p>
                </div>
                <p className="text-[15px]"><span className="sayi font-semibold">≈ {puanYaz(d.puan)}</span> <span className="text-soluk">puan</span> · <span className="sayi">≈ {yuzdeYaz(yuzdelik(d.puan))}</span></p>
                <div className="yazdirma flex gap-2">
                  <button type="button" className="dugme-sade px-3 text-[15px]" aria-label={`Yükle: ${d.ad}`}
                    onClick={() => { const k = cevapCoz(d.kod); if (k) { yukle(k, muafOku(d.muaf)); setMesaj(`${d.ad} netleri yüklendi.`); } else setMesaj(`${d.ad} kaydı eski ya da bozuk; netleri yüklenemedi. Silip yeniden ekleyebilirsin.`); }}>Yükle</button>
                  <button type="button" className="dugme-sade px-3 text-[15px]" aria-label={`Sil: ${d.ad}`}
                    onClick={() => { denemeSil(d.id); setMesaj(`${d.ad} silindi.`); }}>Sil</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-sm text-soluk">Denemeler yalnızca bu cihazda saklanır; sunucuya gönderilmez.</p>
    </section>
  );
}

/** Elle çizilmiş küçük çizgi grafik: tarih sırasıyla puan */
function Grafik({ l }: { l: Deneme[] }) {
  const G = 320, Y = 160, sol = 40, sag = 14, ust = 12, alt = 28;
  const puanlar = l.map((d) => d.puan);
  let enAz = Math.floor(Math.min(...puanlar) / 10) * 10, enCok = Math.ceil(Math.max(...puanlar) / 10) * 10;
  if (enCok - enAz < 20) { enAz = Math.max(100, enAz - 10); enCok = Math.min(500, enCok + 10); }
  if (enCok - enAz < 20) enCok = enAz + 20;
  const orta = Math.round((enAz + enCok) / 20) * 10;
  const izgara = [...new Set([enAz, orta, enCok])];
  const x = (i: number) => sol + ((G - sol - sag) * i) / (l.length - 1);
  const y = (p: number) => ust + ((Y - ust - alt) * (enCok - p)) / (enCok - enAz);
  const ilk = l[0]!, son = l[l.length - 1]!;
  const fark = son.puan - ilk.puan;
  const etiket = `Deneme puanları, ${l.length} deneme: ilk ${ilk.ad} (${uzunTarih(ilk.tarih)}) yaklaşık ${puanYaz(ilk.puan)}, son ${son.ad} (${uzunTarih(son.tarih)}) yaklaşık ${puanYaz(son.puan)}; değişim ${isaretli(fark)} puan.`;

  return (
    <figure className="mt-3">
      <svg role="img" aria-label={etiket} data-testid="deneme-grafik" viewBox={`0 0 ${G} ${Y}`} className="block h-auto w-full max-w-xl text-murekkep" focusable="false">
        {izgara.map((v) => (
          <g key={v}>
            <line x1={sol} x2={G - sag} y1={y(v)} y2={y(v)} stroke="var(--color-cizgi)" strokeWidth={1} />
            <text x={sol - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-soluk)" className="sayi">{v}</text>
          </g>
        ))}
        <polyline points={l.map((d, i) => `${x(i).toFixed(1)},${y(d.puan).toFixed(1)}`).join(" ")} fill="none" stroke="var(--color-cam)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {l.map((d, i) => (
          <circle key={d.id} cx={x(i)} cy={y(d.puan)} r={3.5} fill="var(--color-cam)" stroke="var(--color-yuzey)" strokeWidth={1.5} />
        ))}
        <text x={x(0)} y={Y - 8} textAnchor="start" fontSize={11} fill="var(--color-soluk)">{kisaTarih(ilk.tarih)}</text>
        <text x={x(l.length - 1)} y={Y - 8} textAnchor="end" fontSize={11} fill="var(--color-soluk)">{kisaTarih(son.tarih)}</text>
      </svg>
      <figcaption className="mt-1 text-sm text-soluk">
        Yaklaşık puan, tarih sırasıyla · ilk → son: <span className="sayi">≈ {puanYaz(ilk.puan)} → ≈ {puanYaz(son.puan)}</span> (<span className="sayi">{isaretli(fark)}</span>)
      </figcaption>
      <table className="sr-only">
        <caption>Deneme puanları, tarih sırasıyla</caption>
        <thead><tr><th scope="col">Tarih</th><th scope="col">Deneme</th><th scope="col">Yaklaşık puan</th></tr></thead>
        <tbody>{l.map((d) => <tr key={d.id}><td>{uzunTarih(d.tarih)}</td><td>{d.ad}</td><td>{puanYaz(d.puan)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
