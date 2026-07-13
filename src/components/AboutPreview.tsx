import React from 'react';

interface AboutPreviewProps {
  onNavigate: (target: string) => void;
}

export default function AboutPreview({ onNavigate }: AboutPreviewProps) {
  return (
    <section className="py-24 md:py-32 bg-white border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* 왼쪽: 미니멀 일러스트레이티브 박스 및 브랜드 무드 이미지 교체 영역 */}
          <div className="lg:col-span-5">
            <div className="aspect-4/3 w-full rounded-sm bg-gradient-to-br from-[#FAF9FC] to-[#EFF4FF] border border-brand-border p-8 relative overflow-hidden flex flex-col justify-between shadow-xs group">
              {/* 도트 그리드 */}
              <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#2F6BFF_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <span className="text-[10px] font-extrabold tracking-widest text-brand-primary uppercase font-mono bg-white px-2 py-1 rounded-sm border border-brand-primary/10 shadow-3xs">
                  BRAND STORY
                </span>
                <span className="text-[10px] text-brand-primary/40 font-mono font-bold">EST. 2012</span>
              </div>

              <div className="relative z-10 my-8 flex flex-col items-center">
                <div className="w-16 h-16 rounded-sm bg-white border border-brand-border/60 flex items-center justify-center text-brand-primary shadow-xs mb-4">
                  <span className="text-xl font-black italic font-mono">SK</span>
                </div>
                <h4 className="text-sm font-bold text-brand-text tracking-tight">SINKI CREATIVE LAB</h4>
                <p className="text-[11px] text-brand-text-sub mt-1">오감으로 기억되는 오리지널 브랜드 굿즈</p>
              </div>

              <div className="relative z-10 flex justify-center">
                <div className="px-3.5 py-1.5 bg-white/90 backdrop-blur-xs rounded-sm border border-brand-primary/20 text-[10.5px] text-brand-primary-dark font-medium shadow-2xs">
                  대표 브랜드 스토리 포토 교체 영역
                </div>
              </div>
            </div>
          </div>

          {/* 오른쪽: 핵심 소개 문구 및 리드-인 본문 */}
          <div className="lg:col-span-7">
            <div className="text-left">
              <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
                ABOUT SINKI
              </span>
              
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-text leading-tight mb-6 max-w-xl">
                “아이디어가 오래 기억되는 굿즈가 되도록”
              </h2>
              
              <p className="text-sm sm:text-base text-brand-text-sub leading-relaxed mb-10 max-w-xl">
                신기유통은 캐릭터와 지역의 이야기를 이해하고,<br />
                제품 기획부터 디자인, 제작과 납품까지 함께합니다.
              </p>

              <button
                onClick={() => onNavigate('about')}
                className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-lg shadow-blue-100 hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <span>VIEW MORE</span>
                <span className="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
