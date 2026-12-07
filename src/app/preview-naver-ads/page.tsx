import Link from "next/link";
import { notFound } from "next/navigation";
import { sanitizeAnalyticsLocation } from "@/lib/site-analytics";

export const dynamic = "force-dynamic";

const cases = [
  { label: "네이버 검색광고", query: "?n_campaign_type=1&n_query=sample-search&n_ad=sample-ad", expected: "naver_search_ad", medium: "cpc" },
  { label: "네이버 블로그", query: "?utm_source=naver_blog&utm_medium=referral&utm_campaign=kimsfoam_site", expected: "naver_blog", medium: "referral" },
  { label: "지성아빠네", query: "?utm_source=jiseong_cafe&utm_medium=referral&utm_campaign=kimsfoam_site", expected: "jiseong_cafe", medium: "referral" },
  { label: "광고 표시 없는 일반 방문", query: "?n_query=sample-search", expected: null, medium: null },
  { label: "블로그 링크와 광고 표시가 함께 있을 때", query: "?utm_source=naver_blog&utm_medium=referral&n_campaign_type=1", expected: "naver_blog", medium: "referral" },
];

export default function AttributionPreview() {
  if (process.env.VERCEL_ENV !== "preview") notFound();

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <p className="text-sm">킴스폼 운영 전 미리보기</p>
      <h1 className="mb-4 text-3xl font-bold">네이버 검색광고 유입 분류 확인</h1>
      <p className="mb-6">아래는 예시 주소로 분류를 확인한 결과입니다. 실제 광고를 클릭하거나 Google에 테스트 데이터를 보내지 않습니다.</p>
      <ul className="space-y-3">
        {cases.map(({ label, query, expected, medium }) => {
          const sanitized = sanitizeAnalyticsLocation("https://www.kimsfoam.com/home" + query);
          const params = sanitized ? new URL(sanitized).searchParams : new URLSearchParams();
          const actual = params.get("utm_source");
          const safe = !!sanitized && [...params.keys()].every((key) => ["utm_source", "utm_medium", "utm_campaign"].includes(key));
          const valid = safe && actual === expected && params.get("utm_medium") === medium;
          return <li key={label} className="rounded-xl border p-4"><strong>{label}</strong><p>{valid ? "통과" : "실패"} · {actual ?? "별도 채널 표시 없음"}</p></li>;
        })}
      </ul>
      <Link href="/home" className="mt-6 inline-block underline">홈페이지 미리보기 열기</Link>
    </main>
  );
}
