import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta, SITE } from "@/lib/site";

export const metadata = pageMeta(
  "İletişim – Lise Yolu",
  "Lise Yolu'na soru, öneri ya da veri hatası bildirimi göndermek için iletişim bilgileri.",
  "/iletisim/",
);

/** Sitenin herkese açık deposu: e-posta tanımlı değilken hata bildirimi buradan */
const HATA_BILDIRIM = "https://github.com/BerkayDuzgun/lgs-tercih-rehberi/issues";

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Lise Yolu" baslik="İletişim" />
      <div className="metin">
        <p>
          Bir sorunu fark ettiysen, aklına bir öneri geldiyse ya da yalnızca teşekkür etmek istiyorsan bize yazabilirsin.
          Her mesajı okuyoruz.
        </p>
        {SITE.email ? (
          <p data-testid="eposta">
            E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />Soru, öneri ve veri hatası bildirimi için bu adrese yazabilirsin.
          </p>
        ) : (
          <p data-testid="hata-bildir">
            Hata ya da öneri bildirmek için sitenin herkese açık deposunda{" "}
            <a href={HATA_BILDIRIM} target="_blank" rel="noopener noreferrer">GitHub Issues</a> sayfasına yazabilirsin (GitHub hesabı gerekir).
          </p>
        )}

        <h2>Veri hatası bildirirken</h2>
        <p>Hatayı kolayca bulup düzeltebilmemiz için mesajına şunları eklemen çok işimize yarar:</p>
        <ul>
          <li>Okulun kurum kodu (okul kartında ve e-Okul&apos;da yazan sayı) ve adı,</li>
          <li>Hangi bilginin yanlış göründüğü (taban puan, boş kontenjan, okul türü vb.),</li>
          <li>Varsa doğru bilginin kaynağı, örneğin e-Okul ya da MEB duyurusu.</li>
        </ul>
        <p>
          Bu site MEB ile resmî bağı olmayan bağımsız bir rehberdir. Başvuru, yerleştirme ya da kayıt işlemlerinle ilgili resmî sorular için
          okulunun rehber öğretmenine, il veya ilçe millî eğitim müdürlüğüne başvurmalısın.
        </p>
        <p>
          Sorunun yanıtı belki <Link href="/sss/">sık sorulan sorular</Link> sayfasında vardır, bir göz atmanı öneririz.
        </p>
      </div>
    </main>
  );
}
