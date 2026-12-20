"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Eski /okullar/ bağlantılarını, sorgu parametreleriyle birlikte ana sayfaya taşır */
export function Yonlendir() {
  const router = useRouter();
  useEffect(() => { router.replace(`/${location.search}`); }, [router]);
  return <p>Arama ekranı artık <Link href="/">ana sayfada</Link>. Seni oraya götürüyoruz.</p>;
}
