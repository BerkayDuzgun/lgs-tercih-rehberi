import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { SiradakiAdim } from "@/components/SiradakiAdim";
import { SayfaYolu } from "@/components/YerSayfasi";
import { tarihYaz } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { gunYaz, SINAV, TAKVIM } from "@/lib/takvim";
import { KAYNAK_YILI } from "@/lib/yil";

const Y = TAKVIM.yil;
const K = TAKVIM.kaynak;

export const metadata = pageMeta(
  `${Y} LGS takvimi: merkezî sınav tarihi – Lise Yolu`,
  `${Y} LGS merkezî sınavı ${gunYaz(SINAV.tarih!)} günü. Tarih MEB'in resmî ${Y} sınav takviminden; başvuru, sonuç ve tercih tarihleri açıklanınca eklenecek.`,
  "/takvim/",
);

const YOL: [string, string][] = [["Lise ara", "/"], ["Rehber", "/rehber/"], [`${Y} LGS takvimi`, "/takvim/"]];

export default function Sayfa() {
  return (
    <main>
      <Ld veri={kirinti(YOL)} />
      {/* Yalnız ad, tarih ve düzenleyen: yer ve saat belgede yok, eklenmez */}
      <Ld veri={{
        "@type": "Event", name: `${Y} LGS merkezî sınavı`, startDate: SINAV.tarih,
        organizer: { "@type": "Organization", name: "T.C. Millî Eğitim Bakanlığı", url: "https://www.meb.gov.tr/" },
      }} />
      <SayfaBandi etiket="MEB ÖDSGM · resmî takvim" baslik={`${Y} LGS takvimi`} />
      <div className="mx-auto max-w-2xl px-4 pt-4 pb-10">
        <SayfaYolu yol={YOL} />
        <p className="mt-3">
          {Y} LGS merkezî sınavı <b className="font-semibold">{gunYaz(SINAV.tarih!)}</b> günü yapılacak. Bu tarih MEB&apos;in resmî {Y} sınav takviminde yer alıyor.
          Başvuru, sonuç, tercih ve nakil tarihlerini MEB henüz açıklamadı; bunlar {Y} başvuru ve uygulama kılavuzunda yayımlanır ve açıklanınca buraya eklenir.
        </p>

        <SiradakiAdim />

        <h2 className="mt-10 text-xl font-semibold">Adımlar</h2>
        <ol className="mt-3 space-y-3" data-testid="takvim-listesi">
          {TAKVIM.adimlar.map((a, i) => (
            <li key={a.id} data-adim={a.id} className="flex gap-3 rounded-2xl border border-cizgi bg-yuzey p-4 shadow-sm">
              <span aria-hidden="true" className="sayi grid size-8 shrink-0 place-items-center rounded-full bg-cam-acik font-semibold text-cam">{i + 1}</span>
              <div className="min-w-0">
                <h3 className="font-semibold">{a.ad}</h3>
                {a.tarih ? (
                  <>
                    <p className="mt-0.5 text-lg font-semibold text-cam"><time dateTime={a.tarih}>{gunYaz(a.tarih)}</time></p>
                    {a.belgeAdi && <p className="mt-1 text-[15px] text-soluk">{a.belgeAdi} · {a.kod} · {a.tur?.toLocaleLowerCase("tr")}</p>}
                  </>
                ) : (
                  <p className="mt-0.5 text-[15px] text-soluk">MEB henüz açıklamadı</p>
                )}
              </div>
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-xl font-semibold">Geçen yıl sıra nasıldı?</h2>
        <p className="mt-2">
          {KAYNAK_YILI} takviminde başvurudan nakillere kadar bütün adımlar{" "}
          <Link prefetch={false} href="/rehber/lgs-tercih-nasil-yapilir/" className="font-medium text-cam underline underline-offset-4">LGS tercihi nasıl yapılır</Link>{" "}
          rehberinde, kaynağıyla birlikte duruyor. {Y} tarihleri farklı olabilir; yalnız sırayı görmek için kullan.
        </p>

        <h2 className="mt-10 text-xl font-semibold">Kaynak</h2>
        <p className="mt-2 text-[15px]">
          Kaynak belge: {K.ad}, {SINAV.satir}. satır; yayım tarihi: — (belge tarihi {tarihYaz(K.belgeTarihi)}).
        </p>
        <p><a href={K.url} rel="noopener" className="inline-flex min-h-11 items-center font-medium text-cam underline underline-offset-4">Belgeyi MEB&apos;de aç (PDF)</a></p>
        <p className="mt-2 text-[15px] text-soluk">
          Belgeyi {tarihYaz(K.indirildi)} tarihinde indirdik. Lise Yolu MEB ile resmî bağı olmayan bağımsız bir rehberdir; kesin tarih için MEB duyurularını esas al.
        </p>
      </div>
    </main>
  );
}
