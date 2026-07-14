import React, { useState, useEffect } from 'react';
import { PortfolioItem } from '../types';
import { useData } from '../context/DataContext';
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageSquare, AlertCircle } from 'lucide-react';

interface PortfolioDetailProps {
  id?: string;
  slug: string;
  onBack: () => void;
  onNavigateDetail: (slug: string) => void;
  onInquiryClick: () => void;
}

export default function PortfolioDetail({
  id,
  slug,
  onBack,
  onNavigateDetail,
  onInquiryClick,
}: PortfolioDetailProps) {
  const { portfolioItems } = useData();
  const [project, setProject] = useState<PortfolioItem | null>(null);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  // slug 변경 시 데이터 로드 및 상단 스크롤
  useEffect(() => {
    const found = portfolioItems.find((item) => item.slug === slug);
    if (found) {
      setProject(found);
      setImgError({}); // 리셋
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slug, portfolioItems]);

  if (!project) {
    return (
      <div className="py-40 text-center min-h-screen flex flex-col items-center justify-center">
        <AlertCircle className="w-12 h-12 text-brand-primary mb-4" />
        <h2 className="text-xl font-bold text-brand-text mb-2">프로젝트를 찾을 수 없습니다.</h2>
        <button
          onClick={onBack}
          className="text-brand-primary font-bold text-sm hover:underline"
        >
          목록으로 돌아가기
        </button>
      </div>
    );
  }

  // 이전 및 다음 프로젝트 정보 찾기
  const currentIndex = portfolioItems.findIndex((item) => item.id === project.id);
  const prevProject = currentIndex > 0 ? portfolioItems[currentIndex - 1] : null;
  const nextProject = currentIndex < portfolioItems.length - 1 ? portfolioItems[currentIndex + 1] : null;

  // 이미지 에러 핸들러
  const handleImageError = (key: string) => {
    setImgError((prev) => ({ ...prev, [key]: true }));
  };

  const isMainBgError = imgError['main-bg'] ?? false; // 기본적으로 load 된다고 가정하고 에러나면 true로

  return (
    <article id={id} className="pt-[80px] md:pt-[100px] bg-white min-h-screen">
      
      {/* 1. 최상단: 프로젝트 핵심 헤더 영역 (넉넉한 여백) */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16">
        {/* 목록으로 가기 버튼 */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs md:text-sm font-extrabold text-brand-text-sub hover:text-brand-primary transition-colors duration-200 mb-8 cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>PORTFOLIO LIST</span>
        </button>

        {/* 타이틀 및 카테고리 정보 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <span className="inline-block px-3 py-1 bg-brand-primary-light text-brand-primary text-xs font-black rounded-md border border-brand-primary-light uppercase tracking-widest mb-4">
              {project.category}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-brand-text tracking-tight leading-tight mb-4">
              {project.title}
            </h1>
            <p className="text-lg md:text-xl font-semibold text-brand-primary leading-relaxed max-w-3xl">
              {project.subtitle}
            </p>
          </div>
          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <div className="text-left lg:text-right text-xs md:text-sm text-brand-text-sub space-y-1">
              <p>
                <strong className="text-brand-text font-bold">CLIENT:</strong> 신기유통 제휴사
              </p>
              <p>
                <strong className="text-brand-text font-bold">LOCATION:</strong> 로컬 한정 에디션
              </p>
              <p>
                <strong className="text-brand-text font-bold">RELEASE:</strong> 2026. 07
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 메인 대표 와이드 이미지 영역 (넉넉한 여백 설계) */}
      <div className="w-full bg-brand-surface border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-0 md:px-8 py-0 md:py-10">
          <div className="relative aspect-16/9 md:rounded-2xl overflow-hidden bg-brand-surface shadow-xs">
            {!isMainBgError ? (
              <img
                src={project.bgImage}
                alt={project.title}
                onError={() => handleImageError('main-bg')}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              /* 대표 이미지 로드 실패 시 노출할 우아한 플레이스홀더 */
              <div className="w-full h-full bg-gradient-to-tr from-brand-surface-blue via-brand-primary-light to-[#D9E6FF] flex flex-col items-center justify-center p-8 text-center relative">
                <span className="text-[10px] md:text-xs font-black text-brand-primary tracking-widest uppercase mb-1 block">
                  SELECTED PROJECT ARTWORK
                </span>
                <h2 className="text-lg md:text-2xl font-black text-brand-text mb-3">
                  {project.title}
                </h2>
                <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed max-w-sm mb-4">
                  실제 제품 굿즈 포토슛 이미지를 <code className="bg-white border px-1 py-0.5 rounded text-[10.5px] font-mono">{project.bgImage}</code> 경로로 대체할 수 있습니다.
                </p>
                <div className="px-4 py-1.5 bg-white rounded-full border border-brand-primary/20 text-xs text-brand-primary-dark font-medium shadow-2xs">
                  대표 이미지 교체 영역
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. 기획 세부 스토리 및 포인트 2단 레이아웃 (전문 포트폴리오 스타일) */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* 왼쪽: 프로젝트 스토리 백그라운드 & 기획 (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-10 md:space-y-12">
            
            {/* 프로젝트 배경 */}
            <div>
              <h3 className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-3">
                01. PROJECT BACKGROUND
              </h3>
              <h4 className="text-xl md:text-2xl font-bold text-brand-text mb-4">
                프로젝트 기획 배경 및 시장 기회
              </h4>
              <p className="text-sm sm:text-base text-brand-text-sub leading-relaxed font-normal">
                {project.projectBackground}
              </p>
            </div>

            {/* 기획 방향 */}
            <div>
              <h3 className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-3">
                02. CREATIVE DIRECTION
              </h3>
              <h4 className="text-xl md:text-2xl font-bold text-brand-text mb-4">
                핵심 콘셉트 도출 및 기획 전략
              </h4>
              <p className="text-sm sm:text-base text-brand-text-sub leading-relaxed font-normal">
                {project.planningDirection}
              </p>
            </div>

            {/* 본문 디테일 텍스트 */}
            <div className="border-t border-brand-border pt-8">
              <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed">
                {project.description}
              </p>
            </div>

          </div>

          {/* 오른쪽: 주요 구성 품목 & 디자인/제작 포인트 (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-8 lg:bg-brand-surface lg:p-8 lg:rounded-2xl lg:border lg:border-brand-border lg:shadow-3xs">
            
            {/* 주요 제작 품목 리스트 */}
            <div>
              <h3 className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-4">
                03. CORE PRODUCTS
              </h3>
              <h4 className="text-base sm:text-lg font-bold text-brand-text mb-4">
                실제 개발 및 출하 완료 품목
              </h4>
              <ul className="space-y-2.5">
                {project.mainProducts.map((prod, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-brand-text">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-2 shrink-0" />
                    <span className="font-medium">{prod}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 디자인 및 기술 마감 포인트 */}
            <div className="border-t border-brand-border pt-6 lg:pt-8">
              <h3 className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-4">
                04. MANUFACTURE DETAILS
              </h3>
              <h4 className="text-base sm:text-lg font-bold text-brand-text mb-4">
                소재 선정 및 디자인 마감 핵심 공법
              </h4>
              <ul className="space-y-4">
                {project.designPoints.map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-xs sm:text-sm text-brand-text-sub leading-relaxed">
                    <span className="font-mono font-black text-brand-primary">0{idx + 1}</span>
                    <span className="font-normal">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      </div>

      {/* 4. 세부 제품 상세 포토 컬렉션 (여러 장의 상세 컷 시뮬레이션) */}
      <div className="bg-brand-surface py-20 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono mb-2 block">
              PORTFOLIO GALLERIES
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-brand-text">
              제작 디테일 상세 뷰
            </h3>
          </div>

          {/* 세밀한 여러장의 상세 이미지 컷 그리드 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {project.detailImages.map((imgUrl, index) => {
              const isDetailErr = imgError[`detail-${index}`] ?? false; // 기본적으로 load 된다고 가정하고 에러나면 true로
              return (
                <div
                  key={index}
                  className="relative aspect-4/3 rounded-xl overflow-hidden border border-brand-border bg-white shadow-3xs hover:shadow-sm transition-all duration-300"
                >
                  {!isDetailErr ? (
                    <img
                      src={imgUrl}
                      alt={`${project.title} 상세 포토슛 0${index + 1}`}
                      onError={() => handleImageError(`detail-${index}`)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    /* 상세 이미지 로드 실패 시 나타낼 플레이스홀더 카드 */
                    <div className="w-full h-full bg-gradient-to-b from-white to-brand-surface flex flex-col items-center justify-center p-6 text-center">
                      <span className="text-[9px] font-bold text-brand-primary uppercase tracking-widest mb-1.5 block">
                        DETAIL PHOTO SLOT 0{index + 1}
                      </span>
                      <p className="text-xs text-brand-text-sub leading-relaxed max-w-[200px] mb-3">
                        추가 상세 제품 실물 촬영본을 등록할 수 있는 이미지 영역입니다.
                      </p>
                      <div className="inline-block px-2.5 py-1 bg-brand-surface border border-brand-border text-[9px] text-brand-text-sub font-semibold rounded-md">
                        {imgUrl}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. 이전 / 다음 프로젝트 이동 네비게이터 */}
      <div className="border-b border-brand-border bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-12 flex items-center justify-between gap-4">
          
          {/* 이전 프로젝트 */}
          {prevProject ? (
            <button
              onClick={() => onNavigateDetail(prevProject.slug)}
              className="group flex flex-col items-start text-left cursor-pointer select-none focus:outline-none"
            >
              <span className="text-[10px] md:text-xs font-extrabold tracking-widest text-brand-primary uppercase mb-1.5 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                <span>PREVIOUS PROJECT</span>
              </span>
              <span className="text-sm md:text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors duration-200 truncate max-w-[150px] sm:max-w-xs">
                {prevProject.title}
              </span>
            </button>
          ) : (
            <div className="opacity-0 cursor-default select-none pointer-events-none">
              <span className="text-xs">No project</span>
            </div>
          )}

          {/* 목록 버튼 */}
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-lg border border-brand-border text-xs md:text-sm font-bold text-brand-text-sub hover:text-brand-primary hover:border-brand-primary-light transition-all duration-200 cursor-pointer"
          >
            LIST
          </button>

          {/* 다음 프로젝트 */}
          {nextProject ? (
            <button
              onClick={() => onNavigateDetail(nextProject.slug)}
              className="group flex flex-col items-end text-right cursor-pointer select-none focus:outline-none"
            >
              <span className="text-[10px] md:text-xs font-extrabold tracking-widest text-brand-primary uppercase mb-1.5 flex items-center gap-1">
                <span>NEXT PROJECT</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="text-sm md:text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors duration-200 truncate max-w-[150px] sm:max-w-xs">
                {nextProject.title}
              </span>
            </button>
          ) : (
            <div className="opacity-0 cursor-default select-none pointer-events-none">
              <span className="text-xs">No project</span>
            </div>
          )}

        </div>
      </div>

      {/* 6. 제작 문의 하단 CTA 섹션 */}
      <section className="py-20 md:py-24 bg-brand-surface border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-6 md:px-8 text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#111A35] leading-tight mb-4 max-w-xl mx-auto">
            {project.title}와 같은 맞춤형 성공작을<br />
            여러분의 고유 캐릭터로 완성해 보세요.
          </h2>
          <p className="text-xs sm:text-sm text-brand-text-sub max-w-md mx-auto mb-8 leading-relaxed font-normal">
            기획안 컨셉 스터디부터 원가 절감형 마감 가공법까지, 신기유통의 정밀 생산 매니저가 성심성의껏 파트너십 상담을 전담해 드리겠습니다.
          </p>
          <button
            onClick={onInquiryClick}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-xs active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>이 프로젝트 사양으로 제작 문의하기</span>
          </button>
        </div>
      </section>

    </article>
  );
}
