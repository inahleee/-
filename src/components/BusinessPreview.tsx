import React from 'react';
import { CalendarRange, Paintbrush, ShieldCheck } from 'lucide-react';

interface BusinessPreviewProps {
  onNavigate: (target: string) => void;
}

export default function BusinessPreview({ onNavigate }: BusinessPreviewProps) {
  const groups = [
    {
      icon: CalendarRange,
      title: 'GOODS PLANNING',
      subTitle: '굿즈 기획 및 제품 개발',
      desc: '캐릭터 IP와 로컬 브랜드 스토리를 분석하여 독창적인 콘셉트를 기획하고 최적의 스펙을 설계합니다.',
    },
    {
      icon: Paintbrush,
      title: 'DESIGN',
      subTitle: '제품, 패키지 및 공간 디자인',
      desc: '봉제 인형부터 정밀 금속 가공, 다채로운 패키징 및 팝업 공간까지 통합 브랜드 비주얼을 감각적으로 설계합니다.',
    },
    {
      icon: ShieldCheck,
      title: 'PRODUCTION',
      subTitle: '샘플 제작, 생산 관리, 품질 검수 및 납품',
      desc: '상주 검수를 통한 마이크론 세부 마감 관리와 엄격한 안전성 테스트 통과 후 납기 일정에 맞추어 안심 인도합니다.',
    }
  ];

  return (
    <section className="py-24 md:py-32 bg-brand-surface border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 헤더 */}
        <div className="mb-16 text-center">
          <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
            OUR BUSINESS
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-text max-w-2xl mx-auto leading-tight">
            아이디어에서 완제품 인도까지<br />전 공정 맞춤형 솔루션
          </h2>
        </div>

        {/* 3그룹 요약 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {groups.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-sm border border-brand-border p-8 shadow-xs hover:shadow-lg hover:shadow-blue-50/50 hover:border-brand-primary/20 transition-all duration-500 relative flex flex-col justify-between group h-full"
              >
                {/* 상단 파란 라인 디자인 */}
                <div className="absolute top-0 inset-x-0 h-1 bg-transparent group-hover:bg-brand-primary transition-colors duration-500" />
                
                <div>
                  {/* 아이콘 */}
                  <div className="w-12 h-12 rounded-sm bg-brand-surface-blue flex items-center justify-center text-brand-primary border border-brand-primary-light mb-6 group-hover:scale-105 transition-transform duration-300">
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* 영문 그룹명 */}
                  <h3 className="text-sm font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-1">
                    {item.title}
                  </h3>
                  
                  {/* 국문 그룹명 */}
                  <h4 className="text-base font-black text-brand-text mb-4">
                    {item.subTitle}
                  </h4>

                  {/* 설명 (1~2줄) */}
                  <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
                    {item.desc}
                  </p>
                </div>

                {/* 01, 02, 03 번호 장식 */}
                <span className="absolute bottom-6 right-8 text-3xl font-black italic font-mono text-brand-surface-blue select-none group-hover:text-brand-primary/10 transition-colors duration-300">
                  0{index + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* CTA 버튼 */}
        <div className="text-center">
          <button
            onClick={() => onNavigate('business')}
            className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-lg shadow-blue-100 hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            <span>VIEW BUSINESS</span>
            <span className="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
          </button>
        </div>

      </div>
    </section>
  );
}
