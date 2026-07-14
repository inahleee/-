import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import SectionTitle from './SectionTitle';
import { ArrowUpRight, Sparkles } from 'lucide-react';

interface CategorySectionProps {
  id?: string;
  onNavigate: (target: string) => void;
}

export default function CategorySection({ id, onNavigate }: CategorySectionProps) {
  const { categoryItems } = useData();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const handleImageError = (catId: string) => {
    setImgErrors((prev) => ({ ...prev, [catId]: true }));
  };

  return (
    <section id={id} className="py-24 md:py-32 bg-white relative overflow-hidden">
      {/* Background Decorative Ambient Blobs */}
      <div className="absolute top-1/4 -left-64 w-96 h-96 bg-brand-primary-light/40 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="absolute bottom-1/4 -right-64 w-96 h-96 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none animate-float-reverse" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        {/* 섹션 헤더 타이틀 */}
        <SectionTitle
          engTitle="WHAT WE MAKE"
          korTitle="아이디어를 다양한 굿즈로 완성합니다"
          description="캐릭터와 브랜드의 고유한 이야기와 특징을 섬세하게 해석하고, 제품의 크리에이티브 기획부터 정밀한 실제 본생산 단계까지 완벽하게 컨트롤합니다."
        />

        {/* 카테고리 카드 그리드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {categoryItems.map((cat, index) => {
            const hasError = imgErrors[cat.id] ?? false; // 기본적으로 load 된다고 가정하고 에러나면 true로

            return (
              <div
                key={cat.id}
                onClick={() => onNavigate('portfolio')}
                className="group relative bg-brand-surface rounded-sm overflow-hidden border border-brand-border hover:border-brand-primary/40 shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-500 cursor-pointer flex flex-col h-96"
              >
                {/* Sweep Shine & Gradient Reveal Overlays */}
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10" />
                <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
                  <div className="animate-shine-trigger animate-shine" />
                </div>

                {/* 배경 이미지 영역 */}
                <div className="absolute inset-0 w-full h-full overflow-hidden bg-brand-surface">
                  {!hasError ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      onError={() => handleImageError(cat.id)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    /* 세련된 아이콘 일러스트형 플레이스홀더 */
                    <div className="w-full h-full bg-gradient-to-b from-[#F9FAFC] to-[#EFF4FF] flex flex-col items-center justify-center p-8 text-center relative transition-all duration-500 group-hover:from-[#EFF4FF] group-hover:to-[#E4EDFF]">
                      <div className="absolute top-0 inset-x-0 h-1 bg-brand-primary/20 group-hover:bg-brand-primary transition-colors duration-500" />
                      
                      {/* Interactive Sparkles for visual interest */}
                      <div className="absolute top-4 right-4 text-brand-primary/30 group-hover:text-brand-primary/80 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                        <Sparkles className="w-4 h-4 animate-sparkle" />
                      </div>

                      {/* 미니멀 라인 데코 아이콘 */}
                      <div className="w-14 h-14 rounded-sm bg-white flex items-center justify-center shadow-xs text-brand-primary/80 group-hover:text-brand-primary group-hover:scale-110 transition-all duration-300 mb-4 border border-brand-border/50">
                        <span className="text-sm font-bold tracking-wider font-mono">0{index + 1}</span>
                      </div>

                      <span className="text-[10px] font-bold text-brand-primary tracking-widest uppercase mb-1">
                        {cat.engName}
                      </span>
                      <h3 className="text-lg font-bold text-brand-text mb-3">
                        {cat.name}
                      </h3>
                      
                      <div className="px-3 py-1 bg-white/95 rounded-sm border border-brand-primary/10 text-[11px] text-brand-primary-dark font-medium shadow-3xs group-hover:bg-brand-primary group-hover:text-white group-hover:border-transparent transition-all duration-300">
                        대표 이미지 교체 영역
                      </div>
                    </div>
                  )}

                  {/* 마스크 오버레이 (실제 이미지가 로드될 경우에만 작용하는 가독성 오버레이) */}
                  {!hasError && (
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-text/90 via-brand-text/20 to-transparent transition-opacity duration-500 group-hover:opacity-95 z-5"></div>
                  )}
                </div>

                {/* 텍스트 정보 영역 (실제 이미지 로드 시 덮어쓰는 레이아웃) */}
                {!hasError && (
                  <div className="absolute bottom-0 left-0 w-full p-6 text-white z-10 flex items-end justify-between">
                    <div>
                      <span className="text-[10px] md:text-xs font-bold tracking-widest uppercase text-brand-primary-light/80 block mb-1">
                        {cat.engName}
                      </span>
                      <h3 className="text-lg md:text-xl font-bold tracking-tight">
                        {cat.name}
                      </h3>
                    </div>
                    {/* 우상단 화살표 */}
                    <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center border border-white/20 group-hover:bg-brand-primary group-hover:border-transparent group-hover:scale-110 transition-all duration-300 text-white">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                )}

                {/* 플레이스홀더 로드 상태에서도 우측 하단 화살표 포인트 */}
                {hasError && (
                  <div className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-white flex items-center justify-center border border-brand-border group-hover:border-brand-primary group-hover:bg-brand-primary transition-all duration-300 text-brand-primary shadow-xs z-10">
                    <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
