import React from 'react';
import { useData } from '../context/DataContext';

interface AboutPreviewProps {
  onNavigate: (target: string) => void;
}

export default function AboutPreview({ onNavigate }: AboutPreviewProps) {
  const { companyInfo } = useData();

  const title = companyInfo.aboutTitle || "“아이디어가 오래 기억되는 굿즈가 되도록”";
  const description = companyInfo.aboutDescription || "신기유통은 캐릭터와 지역의 이야기를 이해하고,\n제품 기획부터 디자인, 제작과 납품까지 함께합니다.";
  const image = companyInfo.aboutImage;

  return (
    <section className="py-24 md:py-32 bg-white border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* 왼쪽: 미니멀 일러스트레이티브 박스 및 브랜드 무드 이미지 교체 영역 */}
          <div className="lg:col-span-5">
            <div className="aspect-4/3 w-full rounded-sm bg-gradient-to-br from-[#FAF9FC] to-[#EFF4FF] border border-brand-border relative overflow-hidden flex flex-col justify-between shadow-xs group">
              {/* 도트 그리드 */}
              <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#2F6BFF_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
              
              {image ? (
                <img 
                  src={image} 
                  alt="About SINKI 대표 이미지" 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-750 ease-out group-hover:scale-105 z-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : null}

              {/* Gradient Overlay for legibility if there is an image */}
              {image && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent z-5 pointer-events-none" />
              )}

              <div className={`relative z-10 flex justify-between items-start p-8 ${image ? 'text-white' : ''}`}>
                <span className={`text-[10px] font-extrabold tracking-widest uppercase font-mono px-2 py-1 rounded-sm border shadow-3xs ${image ? 'bg-black/40 border-white/20 text-white' : 'bg-white border-brand-primary/10 text-brand-primary'}`}>
                  BRAND STORY
                </span>
                <span className={`text-[10px] font-mono font-bold ${image ? 'text-white/60' : 'text-brand-primary/40'}`}>EST. 2012</span>
              </div>

              {!image ? (
                <div className="relative z-10 my-8 flex flex-col items-center p-8">
                  <div className="w-16 h-16 rounded-sm bg-white border border-brand-border/60 flex items-center justify-center text-brand-primary shadow-xs mb-4">
                    <span className="text-xl font-black italic font-mono">SK</span>
                  </div>
                  <h4 className="text-sm font-bold text-brand-text tracking-tight">SINKI CREATIVE LAB</h4>
                  <p className="text-[11px] text-brand-text-sub mt-1">오감으로 기억되는 오리지널 B2B 브랜드 굿즈</p>
                </div>
              ) : (
                <div className="flex-1" />
              )}

              <div className="relative z-10 flex justify-center p-8">
                <div className={`px-3.5 py-1.5 backdrop-blur-xs rounded-sm text-[10.5px] font-medium shadow-2xs border ${image ? 'bg-black/55 border-white/15 text-white/95' : 'bg-white/90 border-brand-primary/20 text-brand-primary-dark'}`}>
                  {image ? '대표 브랜드 스토리 포토' : '대표 브랜드 스토리 포토 교체 영역'}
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
              
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-text leading-tight mb-6 max-w-xl whitespace-pre-line">
                {title}
              </h2>
              
              <p className="text-sm sm:text-base text-brand-text-sub leading-relaxed mb-10 max-w-xl whitespace-pre-line">
                {description}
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
