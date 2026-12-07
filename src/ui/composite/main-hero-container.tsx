import Image from "next/image";
import Link from "next/link";

export const Hero = () => (
  <section className="padding-outer w-full" aria-labelledby="home-hero-title">
    <div className="grid w-full overflow-hidden rounded-2xl border border-[#e7ded1] bg-[#f4eee4] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col justify-center px-5 pt-7 pb-6 text-[#302318] sm:px-10 sm:py-10 lg:px-[clamp(2rem,4vw,6rem)] lg:py-12">
        <h1
          id="home-hero-title"
          className="break-keep text-[clamp(1.65rem,5.5vw,2rem)] leading-[1.24] font-bold tracking-tight lg:text-[clamp(1.9rem,3vw,3.6rem)]"
        >
          천장부터 벽 틈까지,
          <br />
          우레탄폼으로 채웁니다.
        </h1>
        <p className="mt-3 max-w-[33rem] break-keep text-sm leading-relaxed text-[#5f4d3d] sm:text-base">
          단독주택·상가·공장·창고의 천장, 벽체와 지붕을 현장에 맞춰 단열합니다.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#543c2b] px-4 text-sm font-bold whitespace-nowrap text-white hover:bg-[#3f2b1e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#543c2b] sm:px-5"
          >
            내 현장 견적 문의
          </Link>
          <Link
            href="#home-project-gallery"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#a48b76] px-4 text-sm font-semibold whitespace-nowrap text-[#543c2b] hover:bg-[#ede2d4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#543c2b] sm:px-5"
          >
            시공사례 보기
          </Link>
        </div>
        <p className="mt-3 break-keep text-xs leading-relaxed text-[#655140] sm:text-sm">
          가입 없이 문의할 수 있어요. 자재와 두께는 상담 후 정해도 됩니다.
        </p>
      </div>
      <div className="relative aspect-[2/1] w-full bg-[#dfd4c7] lg:aspect-auto lg:min-h-[23rem]">
        <Image
          src="/banner/hero-kimsfoam-uiwang.jpg"
          alt="경기 의왕 현장에서 천장 우레탄폼 단열 작업 중인 킴스폼 작업자"
          className="object-cover object-center"
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 48vw"
        />
      </div>
    </div>
  </section>
);
