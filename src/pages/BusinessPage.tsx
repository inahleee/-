import React, { useState } from 'react';
import { SERVICE_ITEMS, PROCESS_ITEMS } from '../data/siteContent';
import { 
  ChevronRight, 
  HelpCircle, 
  PenTool, 
  Layers, 
  CheckCircle2, 
  Truck, 
  ArrowRight,
  Sparkles,
  Award
} from 'lucide-react';

interface BusinessPageProps {
  onNavigate: (target: string) => void;
}

export default function BusinessPage({ onNavigate }: BusinessPageProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  // 서비스 단계별 이미지/일러스트 플레이스홀더를 렌더링하기 위한 데이터
  const servicePlaceholders = [
    {
      title: 'GOODS PLANNING',
      desc: '타깃 고객 분석 및 시즈널 테마 기획안 구체화',
      tag: '01 PLANNING',
    },
    {
      title: 'PRODUCT DESIGN',
      desc: '정밀 CAD 도면 설계 및 PANTONE 컬러 배색',
      tag: '02 DESIGN',
    },
    {
      title: 'PACKAGE DESIGN',
      desc: '패키지 칼선 목업 설계 및 크리에이티브 지형 가공',
      tag: '03 PACKAGE',
    },
    {
      title: 'SAMPLE DEVELOPMENT',
      desc: '정밀 샘플 제작 및 비례감/터치감 1차 검수',
      tag: '04 MOCKUP',
    },
    {
      title: 'PRODUCTION & QC',
      desc: '생산 라인 가동 및 2단계 전수 품질 검증',
      tag: '05 QUALITY',
    },
    {
      title: 'DELIVERY',
      desc: '카톤 완충 이중 포장 및 최종 직배송 유통 지원',
      tag: '06 DELIVERY',
    },
  ];

  // 프로세스 단계별 매칭되는 아이콘 목록
  const stepIcons = [
    HelpCircle,  // 01 문의 및 상담
    PenTool,     // 02 기획 및 디자인
    Layers,      // 03 샘플 제작
    CheckCircle2,// 04 본생산 및 검수
    Truck        // 05 포장 및 납품
  ];

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-white animate-fade-in-up">
      
      {/* 1. 페이지 타이틀 배너 */}
      <div className="bg-brand-surface border-y border-brand-border py-16 md:py-20 mb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
            OUR BUSINESS
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-brand-text tracking-tight mb-4">
            사업 분야 및 제작 서비스
          </h1>
          <p className="text-sm sm:text-base text-brand-text-sub max-w-2xl leading-relaxed font-medium">
            아이디어가 명품 실물 제품으로 태어나기까지의 모든 과정을 전문적으로 원스톱 케어합니다. 신기유통이 지향하는 타협 없는 퀄리티 솔루션을 경험해 보세요.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 2. ALL-IN-ONE GOODS SOLUTION 세부 소개 */}
        <div className="mb-28">
          <div className="mb-12">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
              ALL-IN-ONE GOODS SOLUTION
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight mb-4">
              기획부터 디자인, 샘플과 완제품 납품까지
            </h2>
            <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed max-w-2xl font-medium">
              각 분야 전담 베테랑 팀원들이 촘촘하게 연결되어 하나의 목표 아래 한 몸처럼 움직이며, 고감도 캐릭터 굿즈의 완벽한 퀄리티를 유지합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            {/* 왼쪽: 서비스 항목 선택 영역 (lg:col-span-7) */}
            <div className="lg:col-span-7 flex flex-col justify-center gap-4">
              {SERVICE_ITEMS.map((item, index) => {
                const isActive = index === activeStep;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveStep(index)}
                    className={`p-5 md:p-6 rounded-sm border transition-all duration-300 cursor-pointer select-none group relative overflow-hidden ${
                      isActive
                        ? 'bg-brand-surface-blue border-brand-primary/30 shadow-xs'
                        : 'bg-white border-brand-border hover:border-brand-primary/20 hover:bg-brand-surface/50'
                    }`}
                  >
                    <div
                      className={`absolute left-0 top-0 h-full w-1 transition-all duration-300 ${
                        isActive ? 'bg-brand-primary' : 'bg-transparent'
                      }`}
                    />

                    <div className="flex items-start gap-4">
                      <span
                        className={`text-sm md:text-base font-black italic font-mono transition-colors duration-300 ${
                          isActive ? 'text-brand-primary' : 'text-brand-text-sub/50 group-hover:text-brand-primary/70'
                        }`}
                      >
                        0{index + 1}
                      </span>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-baseline gap-2 mb-2">
                          <h3
                            className={`text-base md:text-lg font-bold tracking-tight transition-colors duration-300 ${
                              isActive ? 'text-brand-primary' : 'text-brand-text'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <span className="text-[10px] md:text-xs font-semibold tracking-wider font-mono text-brand-text-sub/60">
                            {item.engTitle}
                          </span>
                        </div>

                        <div
                          className={`transition-all duration-500 overflow-hidden ${
                            isActive
                              ? 'max-h-40 opacity-100 mt-2'
                              : 'max-h-0 opacity-0'
                          }`}
                        >
                          <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        className={`w-5 h-5 transition-all duration-300 ${
                          isActive
                            ? 'text-brand-primary translate-x-1 rotate-90'
                            : 'text-brand-text-sub/40 group-hover:text-brand-primary/60 group-hover:translate-x-0.5'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 오른쪽: 이미지 플레이스홀더 뷰어 영역 (lg:col-span-5) */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full h-full min-h-[400px] lg:min-h-0 rounded-sm overflow-hidden border border-brand-border bg-gradient-to-br from-[#FAF9FC] to-brand-primary-light p-8 md:p-10 flex flex-col justify-between relative shadow-xs transition-all duration-500">
                <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#2F6BFF_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
                
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-brand-primary uppercase font-mono bg-white/90 px-3 py-1.5 rounded-sm border border-brand-primary/10 shadow-3xs">
                    {servicePlaceholders[activeStep].tag}
                  </span>
                  <span className="text-sm font-bold text-brand-primary/40 font-mono">
                    SINKI BUSINESS
                  </span>
                </div>

                <div className="relative z-10 my-12 flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-sm bg-white border border-brand-border/60 flex items-center justify-center text-brand-primary shadow-xs mb-6">
                    <span className="text-2xl font-black italic font-mono">0{activeStep + 1}</span>
                  </div>
                  
                  <h4 className="text-lg md:text-xl font-bold text-brand-text tracking-tight text-center mb-2">
                    {servicePlaceholders[activeStep].title}
                  </h4>
                  <p className="text-xs sm:text-sm text-brand-text-sub text-center leading-relaxed max-w-xs font-medium">
                    {servicePlaceholders[activeStep].desc}
                  </p>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <div className="px-4 py-2 bg-white/90 backdrop-blur-xs rounded-sm border border-brand-primary/20 text-xs text-brand-primary-dark font-medium shadow-2xs">
                    대표 가이드 이미지 교체 영역
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. 제작 프로세스 (OUR PROCESS) 세부 단계 */}
        <div className="mb-28 bg-brand-surface rounded-sm border border-brand-border py-20 px-6 md:px-12 overflow-hidden">
          <div className="max-w-3xl mb-16">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
              OUR PRODUCTION PROCESS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight mb-4">
              신기유통만의 철저한 5단계 명품 제작 타임라인
            </h2>
            <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
              소비자의 소장 가치를 극대화하고, 납기 지연 리스크를 사전에 소멸시키기 위한 자사 특유의 안심 계약 생산 방식입니다.
            </p>
          </div>

          {/* 데스크톱: 가로 타임라인 */}
          <div className="hidden md:block relative mb-8">
            <div className="absolute top-1/2 left-0 w-full h-[3px] bg-brand-border -translate-y-[28px] z-0" />
            <div
              className="absolute top-1/2 left-0 h-[3px] bg-brand-primary -translate-y-[28px] z-0 transition-all duration-750 ease-out"
              style={{
                width: hoveredStep !== null
                  ? `${(hoveredStep / (PROCESS_ITEMS.length - 1)) * 100}%`
                  : '25%'
              }}
            />

            <div className="grid grid-cols-5 gap-4 relative z-10">
              {PROCESS_ITEMS.map((item, index) => {
                const IconComponent = stepIcons[index];
                const isHovered = hoveredStep === index;
                const isHighlighted = hoveredStep !== null ? index <= hoveredStep : index === 0;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col items-center text-center px-2"
                    onMouseEnter={() => setHoveredStep(index)}
                    onMouseLeave={() => setHoveredStep(null)}
                  >
                    <div
                      className={`w-14 h-14 rounded-sm flex items-center justify-center border-3 transition-all duration-500 cursor-pointer mb-6 ${
                        isHighlighted
                          ? 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/20 scale-105'
                          : 'bg-white text-brand-text-sub border-brand-border'
                      } ${isHovered ? 'scale-110 shadow-lg' : ''}`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <span
                      className={`text-xs font-black font-mono tracking-widest mb-2 transition-colors duration-300 ${
                        isHighlighted ? 'text-brand-primary' : 'text-brand-text-sub/50'
                      }`}
                    >
                      STEP {item.step}
                    </span>

                    <h3 className="text-base font-bold text-brand-text tracking-tight mb-2">
                      {item.title}
                    </h3>

                    <p className="text-xs text-brand-text-sub leading-relaxed max-w-[200px] font-medium">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 모바일: 세로 타임라인 */}
          <div className="block md:hidden relative pl-8">
            <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-brand-border z-0" />

            <div className="flex flex-col gap-10 relative z-10">
              {PROCESS_ITEMS.map((item, index) => {
                const IconComponent = stepIcons[index];
                const isActive = index === 0;

                return (
                  <div key={item.id} className="relative flex items-start gap-5">
                    <div
                      className={`absolute -left-12 top-0.5 w-10 h-10 rounded-sm flex items-center justify-center border-2 transition-all duration-300 ${
                        isActive
                          ? 'bg-brand-primary text-white border-brand-primary shadow-md'
                          : 'bg-white text-brand-text-sub border-brand-border'
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs font-extrabold font-mono text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-sm border border-brand-primary/10">
                          STEP {item.step}
                        </span>
                        <h3 className="text-base font-bold text-brand-text tracking-tight">
                          {item.title}
                        </h3>
                      </div>

                      <p className="text-sm text-brand-text-sub leading-relaxed font-medium">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. 제작 문의 CTA */}
        <div className="border border-brand-border bg-brand-surface rounded-sm p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary-light/20 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-text tracking-tight mb-4">
            아이디어를 매혹적인 실물 가치로 만들어 볼까요?
          </h2>
          <p className="text-xs sm:text-sm text-brand-text-sub mb-8 max-w-xl mx-auto leading-relaxed font-medium">
            신기유통만의 올인원 제작 솔루션을 통해 머릿속의 디자인을 가장 완벽하게 오감으로 기억되는 오리지널 굿즈로 직조해 보세요. 지금 문의를 접수해 주시면 전문 PM이 즉시 대응해 드립니다.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={() => onNavigate('contact')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-lg shadow-blue-100 transition-all cursor-pointer"
            >
              <span>제작 문의 신청하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('portfolio')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white border border-brand-border text-brand-text text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-surface hover:border-brand-primary/40 transition-all cursor-pointer"
            >
              <span>포트폴리오 보러 가기</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
