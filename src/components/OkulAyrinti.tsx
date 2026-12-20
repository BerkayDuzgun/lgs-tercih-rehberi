"use client";
import { yuzdelik } from "@/lib/hesap";
import { baslik, puanYaz, yuzdeYaz, type OkulVerisi, type Program } from "@/lib/okul";
import { OkulDugmeleri, TurRozeti } from "./OkulKarti";
import { alanYaz } from "./okulYardim";
import { Pencere } from "./Pencere";

function Satir({ ad, children, not }: { ad: string; children: React.ReactNode; not?: string }) {
  return (
    <div className="border-b border-cizgi py-3 last:border-0">
      <dt className="text-sm text-soluk">{ad}</dt>
      <dd className="font-semibold">{children}</dd>
      {not && <dd className="text-sm text-soluk">{not}</dd>}
    </div>
  );
}

export function OkulAyrinti({ p, veri, kapat, sec, bildir }: {
  p: Program; veri: OkulVerisi; kapat: () => void; sec: (p: Program) => void; bildir: (m: string) => void;
}) {
  const kardes = veri.programlar.filter((x) => x.kod === p.kod && x.id !== p.id);
  return (
    <Pencere baslik={p.ad} kapat={kapat} alt={<OkulDugmeleri p={p} bildir={bildir} buyuk />}>
      <TurRozeti tur={p.tur} />
      <p className="text-[15px] text-soluk">{p.turAdi}</p>
      <dl className="mt-2">
        <Satir ad="İl / ilçe">{baslik(p.il)} / {baslik(p.ilce)}</Satir>
        <Satir ad="Taban (emsal) puan" not="e-Okul'daki emsal puan; nakillerle güncellenir. Çizgi, tabanın oluşmadığını gösterir.">{puanYaz(p.taban)}</Satir>
        <Satir ad="Yaklaşık yüzdelik dilim" not="Tabandan 2026 puan dağılımıyla hesaplanır; resmî değildir.">{p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban))}</Satir>
        <Satir ad="Güncel boş kontenjan" not="e-Okul'da şu an görünen boş yer sayısı; okulun toplam kontenjanı değildir.">{p.bosKontenjan ?? "—"}</Satir>
        <Satir ad="Yabancı dil">{p.dil ?? "—"}</Satir>
        <Satir ad="Hazırlık sınıfı">{p.hazirlik ? "Var" : "Yok"}</Satir>
        {alanYaz(p.alan) && <Satir ad="Alan / program">{alanYaz(p.alan)}</Satir>}
        <Satir ad="Pansiyon ve toplam kontenjan" not="Bu bilgiyi okuldan veya MEB duyurularından öğren.">Bu kaynakta yok</Satir>
        <Satir ad="Kurum kodu">{p.kod}</Satir>
      </dl>
      {kardes.length > 0 && (
        <section className="mt-4">
          <h3 className="font-baslik font-semibold">Bu okulun diğer programları</h3>
          <ul className="mt-2 grid gap-2">
            {kardes.map((k) => (
              <li key={k.id}>
                <button className="dugme-sade w-full justify-between text-left font-medium" onClick={() => sec(k)}>
                  <span>{k.turAdi}{k.dil ? ` · ${k.dil}` : ""}{alanYaz(k.alan) ? ` · ${alanYaz(k.alan)}` : ""}</span>
                  <span className="shrink-0 tabular-nums">{puanYaz(k.taban)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-4 text-sm text-soluk">Kaynak: {veri.kaynak}, {veri.okundu} tarihinde okundu. Kesin bilgi için e-Okul&apos;u esas al.</p>
    </Pencere>
  );
}
