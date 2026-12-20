import Link from "next/link";
import { pageMeta, SITE } from "@/lib/site";

export const metadata = pageMeta(
  "İletişim – LGS Lise Rehberi",
  "LGS Lise Rehberi'ne soru, öneri ya da veri hatası bildirimi göndermek için iletişim bilgileri.",
  "/iletisim/",
);

export default function Sayfa() {
  return (
    <main className="metin">
      <h1>İletişim</h1>
      <p>
        Bir sorunu fark ettiysen, aklına bir öneri geldiyse ya da yalnızca teşekkür etmek istiyorsan bize yazabilirsin.
        Her mesajı okuyoruz.
      </p>
      {SITE.email ? (
        <p>
          E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      ) : (
        <p>İletişim adresi henüz tanımlanmadı. Kısa süre içinde bu sayfaya eklenecek.</p>
      )}

      <h2>Veri hatası bildirirken</h2>
      <p>Hatayı hızlıca bulup düzeltebilmemiz için mesajına şunları eklemen çok işimize yarar:</p>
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
    </main>
  );
}
