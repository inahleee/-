import React, { useState } from 'react';
import { SERVICE_ITEMS } from '../data/siteContent';
import SectionTitle from './SectionTitle';
import { ChevronRight } from 'lucide-react';

interface ServiceSectionProps {
  id?: string;
}

export default function ServiceSection({ id }: ServiceSectionProps) {
  const [activeStep, setActiveStep] = useState(0);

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

  return (
    <section id={id} className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* 섹션 타이틀 */}
        <SectionTitle
          engTitle="ALL-IN-ONE GOODS SOLUTION"
          korTitle="기획부터 납품까지, 한 번에 진행합니다"
          description="신기유통 SINKI은 분절된 외주 제작 방식에서 벗어나, 굿즈의 태동 단계부터 고품격 디자인, 철저한 생산 및 최종 유통 단계까지 밀착 통합 수행합니다."
        />

        {/* 2단 반응형 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          
          {/* 왼쪽: 아코디언/리스트 메뉴 (lg:col-span-7) */}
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
                  {/* 왼쪽 테두리 액센트 */}
                  <div
                    className={`absolute left-0 top-0 h-full w-1 transition-all duration-300 ${
                      isActive ? 'bg-brand-primary' : 'bg-transparent'
                    }`}
                  />

                  <div className="flex items-start gap-4">
                    {/* 단계 번호 */}
                    <span
                      className={`text-sm md:text-base font-black italic font-mono transition-colors duration-300 ${
                        isActive ? 'text-brand-primary' : 'text-brand-text-sub/50 group-hover:text-brand-primary/70'
                      }`}
                    >
                      0{index + 1}
                    </span>

                    <div className="flex-1">
                      {/* 제목 영역 (한글 및 영문) */}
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

                      {/* 설명 (아코디언 형태: 활성화일때만 전체 표시) */}
                      <div
                        className={`transition-all duration-500 overflow-hidden ${
                          isActive
                            ? 'max-h-40 opacity-100 mt-2'
                            : 'max-h-0 opacity-0'
                        }`}
                      >
                        <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* 우측 아이콘 */}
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

          {/* 오른쪽: 이미지/플레이스홀더 영역 (lg:col-span-5) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full h-full min-h-[380px] lg:min-h-0 rounded-sm overflow-hidden border border-brand-border bg-gradient-to-br from-[#FAF9FC] to-brand-primary-light p-8 md:p-10 flex flex-col justify-between relative shadow-xs transition-all duration-500">
              {/* 도트 그리드 백그라운드 디자인 */}
              <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#2F6BFF_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
              
              {/* 상단 뱃지 */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-brand-primary uppercase font-mono bg-white/90 px-3 py-1.5 rounded-sm border border-brand-primary/10 shadow-3xs">
                  {servicePlaceholders[activeStep].tag}
                </span>
                <span className="text-sm font-bold text-brand-primary/40 font-mono">
                  SINKI SOLUTION
                </span>
              </div>

              {/* 중앙 일러스트 플레이스홀더 그래픽 */}
              <div className="relative z-10 my-12 flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-sm bg-white border border-brand-border/60 flex items-center justify-center text-brand-primary shadow-xs mb-6 group-hover:scale-105 transition-transform duration-500">
                  <span className="text-2xl font-black italic font-mono">0{activeStep + 1}</span>
                </div>
                
                <h4 className="text-lg md:text-xl font-bold text-brand-text tracking-tight text-center mb-2">
                  {servicePlaceholders[activeStep].title}
                </h4>
                <p className="text-xs sm:text-sm text-brand-text-sub text-center leading-relaxed max-w-xs">
                  {servicePlaceholders[activeStep].desc}
                </p>
              </div>

              {/* 하단 교체 영역 가이드라인 */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="px-4 py-2 bg-white/90 backdrop-blur-xs rounded-sm border border-brand-primary/20 text-xs text-brand-primary-dark font-medium shadow-2xs">
                  대표 이미지 / 프로세스 포토 교체 영역
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
