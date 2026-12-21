import { baslik } from "./bicim";

/** e-Okul alan adı büyük harfle gelir; okunur hâle getirir, anlamsız "ALANI YOK"u atar */
export const alanYaz = (a: string | null) => (!a || a === "ALANI YOK" ? null : baslik(a.replace(/\s*\(SINAVLI\)$/, "")));
