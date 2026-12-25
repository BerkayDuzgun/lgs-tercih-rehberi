import Link from "next/link";

/** JavaScript kapalıyken araç sayfalarında görünen not (Yenileme 21). Sunucuda çizilir; JS açıkken hiç görünmez. */
export function JsGerekli({ arac }: { arac: string }) {
  return (
    <noscript>
      {/* JS kapalıyken yalnız JS ile dolan yer tutucular ("yükleniyor") gizlenir */}
      <style>{".js-gerek{display:none!important}"}</style>
      <p className="my-4 rounded-2xl border border-cizgi-koyu bg-yuzey p-4 text-[15px]" data-testid="js-gerekli">
        {arac} JavaScript gerektirir. Tarayıcında JavaScript&apos;i açınca kullanabilirsin. Taban puanlarını JavaScript olmadan da okuyabilirsin:{" "}
        <Link href="/il/" className="text-cam underline underline-offset-4">illere göre liseler</Link>,{" "}
        <Link href="/tur/" className="text-cam underline underline-offset-4">okul türlerine göre</Link>,{" "}
        <Link href="/en-yuksek-taban-puanli-liseler/" className="text-cam underline underline-offset-4">en yüksek tabanlı liseler</Link>.
      </p>
    </noscript>
  );
}
