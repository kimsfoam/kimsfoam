"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  analyticsChangeEvent,
  analyticsSettingsEvent,
  classifyAnalyticsLink,
  getAnalyticsPreference,
  isAnalyticsPage,
  measurementId,
  recordAnalyticsPage,
  setAnalyticsPreference,
  setAnalyticsEligible,
  trackSiteEvent,
} from "@/lib/site-analytics";

function subscribe(callback: () => void) {
  window.addEventListener(analyticsChangeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(analyticsChangeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

export function SiteAnalytics() {
  const path = usePathname();
  const { status } = useSession();
  const preference = useSyncExternalStore(subscribe, getAnalyticsPreference, () => "unset");
  const [settings, openSettings] = useState(false);
  const isPublic = status === "unauthenticated" && isAnalyticsPage(path);
  const active = isPublic && preference === "allow";

  useEffect(() => {
    const listener = () => openSettings(true);
    window.addEventListener(analyticsSettingsEvent, listener);
    return () => window.removeEventListener(analyticsSettingsEvent, listener);
  }, []);

  useEffect(() => {
    setAnalyticsEligible(active);
    if (active && path) recordAnalyticsPage();
  }, [active, path]);

  useEffect(() => {
    if (!active) return;
    function collect(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href");
      if (!href) return;
      const kind = classifyAnalyticsLink(href, window.location.href);
      if (kind) trackSiteEvent(kind);
    }
    document.addEventListener("click", collect, true);
    return () => document.removeEventListener("click", collect, true);
  }, [active]);

  if (!isPublic) return null;
  const showChoice = settings || preference === "unset";

  return (
    <>
      {active && (
        <Script
          id="kimsfoam-ga4"
          src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
          strategy="afterInteractive"
        />
      )}
      {showChoice && (
        <aside
          aria-label="선택 방문 통계 설정"
          className="fixed right-3 bottom-[4.75rem] z-40 max-w-[22rem] rounded-xl border border-[#ddcfc0] bg-white p-3.5 text-[#302318] shadow-lg max-sm:left-3 sm:bottom-4"
        >
          <p className="text-sm font-bold">방문 통계 수집 (선택)</p>
          <p className="mt-1 text-xs leading-relaxed">
            Google 애널리틱스로 방문 경로와 페이지 이동, 문의 버튼 이용을 확인합니다. 선택하지 않아도 견적 문의는 가능합니다.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setAnalyticsPreference("deny"); openSettings(false); }} className="min-h-10 rounded-lg border border-[#977f6a] px-3 text-sm font-semibold">
              수집 안 함
            </button>
            <button type="button" onClick={() => { setAnalyticsPreference("allow"); openSettings(false); }} className="min-h-10 rounded-lg bg-[#543c2b] px-3 text-sm font-semibold text-white">
              허용
            </button>
          </div>
        </aside>
      )}
    </>
  );
}

export function AnalyticsSettingsButton() {
  const { status } = useSession();
  const path = usePathname();
  return status === "unauthenticated" && isAnalyticsPage(path) ? (
    <button
      type="button"
      className="text-small text-text-gray mt-2 self-start text-left underline"
      onClick={() => window.dispatchEvent(new Event(analyticsSettingsEvent))}
    >
      방문 통계 설정
    </button>
  ) : null;
}
