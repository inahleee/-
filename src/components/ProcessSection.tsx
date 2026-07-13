import React, { useState } from 'react';
import { PROCESS_ITEMS } from '../data/siteContent';
import SectionTitle from './SectionTitle';
import { HelpCircle, PenTool, Layers, CheckCircle2, Truck } from 'lucide-react';

interface ProcessSectionProps {
  id?: string;
}

export default function ProcessSection({ id }: ProcessSectionProps) {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  // 단계별 매칭되는 아이콘 목록
  const stepIcons = [
    HelpCircle,  // 01 문의 및 상담
    PenTool,     // 02 기획 및 디자인
    Layers,      // 03 샘플 제작
    CheckCircle2,// 04 본생산 및 검수
    Truck        // 05 포장 및 납품
  ];

  return (
    <section id={id} className="py-24 md:py-32 bg-brand-surface border-y border-brand-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* 섹션 헤더 */}
        <SectionTitle
          engTitle="OUR PROCESS"
          korTitle="굿즈가 완성되는 과정"
          description="클라이언트의 아이디어가 세상에 하나뿐인 웰메이드 브랜드 굿즈로 거듭나기까지, 신기유통이 정립한 5단계의 명확하고 철저한 생산 검증 타임라인입니다."
        />

        {/* 데스크톱: 가로형 타임라인 (md 이상 노출) */}
        <div className="hidden md:block relative mt-16 mb-8">
          {/* 중앙 가로 진행 라인 */}
          <div className="absolute top-1/2 left-0 w-full h-[3px] bg-brand-border -translate-y-[28px] z-0" />
          
          {/* 가로 진행 채우기 라인 (hover 상태에 따라 유동적으로 차오르는 트랜지션 제공) */}
          <div
            className="absolute top-1/2 left-0 h-[3px] bg-brand-primary -translate-y-[28px] z-0 transition-all duration-750 ease-out"
            style={{
              width: hoveredStep !== null
                ? `${(hoveredStep / (PROCESS_ITEMS.length - 1)) * 100}%`
                : '25%' // 기본값 1단계까지 활성화 느낌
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
                  {/* 단계 원형 포인트 & 아이콘 */}
                  <div
                    className={`w-14 h-14 rounded-sm flex items-center justify-center border-3 transition-all duration-500 cursor-pointer mb-6 ${
                      isHighlighted
                        ? 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/20 scale-105'
                        : 'bg-white text-brand-text-sub border-brand-border'
                    } ${isHovered ? 'scale-110 shadow-lg' : ''}`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  {/* 단계 번호 뱃지 */}
                  <span
                    className={`text-xs font-black font-mono tracking-widest mb-2 transition-colors duration-300 ${
                      isHighlighted ? 'text-brand-primary' : 'text-brand-text-sub/50'
                    }`}
                  >
                    STEP {item.step}
                  </span>

                  {/* 한글 타이틀 */}
                  <h3 className="text-base font-bold text-brand-text tracking-tight mb-2">
                    {item.title}
                  </h3>

                  {/* 세부 내용 설명 */}
                  <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed max-w-[200px]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 모바일: 세로형 타임라인 (md 미만 노출) */}
        <div className="block md:hidden relative mt-12 pl-8">
          {/* 왼쪽 세로 기둥 타임라인 라인 */}
          <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-brand-border z-0" />

          <div className="flex flex-col gap-10 relative z-10">
            {PROCESS_ITEMS.map((item, index) => {
              const IconComponent = stepIcons[index];
              const isActive = index === 0; // 모바일은 1단계 기본 활성화 연출

              return (
                <div key={item.id} className="relative flex items-start gap-5">
                  {/* 세로 타임라인 왼쪽 아이콘 포인트 */}
                  <div
                    className={`absolute -left-12 top-0.5 w-10 h-10 rounded-sm flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-brand-primary text-white border-brand-primary shadow-md'
                        : 'bg-white text-brand-text-sub border-brand-border'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>

                  {/* 텍스트 내용 */}
                  <div className="flex-1">
                    {/* 단계 표시 및 타이틀 */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-extrabold font-mono text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-sm border border-brand-primary/10">
                        STEP {item.step}
                      </span>
                      <h3 className="text-base font-bold text-brand-text tracking-tight">
                        {item.title}
                      </h3>
                    </div>

                    {/* 설명 */}
                    <p className="text-sm text-brand-text-sub leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
