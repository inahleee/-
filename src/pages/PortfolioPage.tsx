import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../data/siteContent';
import PortfolioCard from '../components/PortfolioCard';
import { Search, X } from 'lucide-react';

interface PortfolioPageProps {
  onPortfolioClick: (slug: string) => void;
}

export default function PortfolioPage({ onPortfolioClick }: PortfolioPageProps) {
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 필터 항목 정의
  const filters = [
    { label: 'ALL', value: 'ALL' },
    { label: 'CHARACTER GOODS', value: 'CHARACTER GOODS' },
    { label: 'LOCAL EDITION', value: 'LOCAL EDITION' },
    { label: 'PACKAGE', value: 'PACKAGE' },
    { label: 'JEWELRY', value: 'JEWELRY' },
    { label: 'SPACE', value: 'SPACE' },
  ];

  // 필터링 및 검색어가 적용된 포트폴리오 리스트
  const filteredProjects = PORTFOLIO_DATA.filter((project) => {
    // 1. 카테고리 필터 매칭
    const matchesCategory = activeFilter === 'ALL' || project.category === activeFilter;
    
    // 2. 검색어 매칭
    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesCategory;

    const matchesTitle = project.title.toLowerCase().includes(query);
    const matchesSubtitle = project.subtitle?.toLowerCase().includes(query) ?? false;
    const matchesDescription = project.description.toLowerCase().includes(query);
    const matchesProducts = project.mainProducts?.some((p) => p.toLowerCase().includes(query)) ?? false;
    
    return matchesCategory && (matchesTitle || matchesSubtitle || matchesDescription || matchesProducts);
  });

  // 검색 초기화 핸들러
  const handleResetSearch = () => {
    setSearchQuery('');
    setActiveFilter('ALL');
  };

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-brand-surface border-y border-brand-border animate-fade-in-up">
      
      {/* 1. 페이지 타이틀 배너 */}
      <div className="bg-white border-y border-brand-border py-16 md:py-20 mb-16">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
            SELECTED PROJECTS
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-brand-text tracking-tight mb-4">
            성공 포트폴리오
          </h1>
          <p className="text-sm sm:text-base text-brand-text-sub max-w-2xl leading-relaxed font-medium">
            전국 각지의 브랜드 IP 파트너들과 함께 완성한 깊은 가치의 제작 사례들을 자유롭게 검색하고 필터링해 보세요.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8">

        {/* 2. 굿즈 통합 검색 창 - 필터 및 콘텐츠 상단 위에 고정 */}
        <div className="relative max-w-lg mx-auto mb-10 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-text-sub/40 group-focus-within:text-brand-primary transition-colors duration-200">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제작 굿즈명, 프로젝트, 한정판 지역 등으로 검색..."
            className="w-full pl-10 pr-10 py-3 rounded-sm border border-brand-border bg-white text-xs sm:text-sm text-brand-text placeholder-brand-text-sub/30 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 transition-all duration-200 shadow-2xs hover:border-brand-border/80"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-brand-text-sub/30 hover:text-brand-text transition-colors cursor-pointer"
              title="검색어 지우기"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 검색 결과 카운트 안내 */}
        {searchQuery.trim() !== '' && (
          <div className="text-center -mt-6 mb-8">
            <p className="text-[11px] font-bold text-brand-text-sub/70">
              &lsquo;<span className="text-brand-primary">{searchQuery}</span>&rsquo; 검색 결과 : 총 <span className="text-brand-primary">{filteredProjects.length}</span>개의 프로젝트를 찾았습니다.
            </p>
          </div>
        )}

        {/* 필터 탭 바 - 모바일 가로 스크롤 */}
        <div className="flex items-center justify-start lg:justify-center gap-2 mb-12 overflow-x-auto pb-4 -mx-6 px-6 lg:mx-0 lg:px-0 scrollbar-none">
          {filters.map((filter) => {
            const isSelected = activeFilter === filter.value;
            return (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`px-5 py-2.5 rounded-sm text-xs md:text-sm font-semibold tracking-wider whitespace-nowrap transition-all duration-300 border cursor-pointer ${
                  isSelected
                    ? 'bg-brand-primary text-white border-transparent shadow-xs'
                    : 'bg-white text-brand-text-sub border-brand-border hover:border-brand-primary/40 hover:text-brand-primary'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* 에디토리얼 비대칭 그리드 또는 일반 그리드 배치 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 md:gap-8">
          {filteredProjects.map((project, index) => {
            // 필터링/검색 활성화 상태일 때는 안정된 정렬을 위해 동일 크기로 설정하고, 전체 ALL 상태이며 검색어가 없을 때만 비대칭 레이아웃 적용
            let gridSpan = 'lg:col-span-3';
            
            if (activeFilter === 'ALL' && searchQuery.trim() === '') {
              if (index === 0) {
                gridSpan = 'lg:col-span-4'; // 부산 트레인 (크게 강조)
              } else if (index === 1) {
                gridSpan = 'lg:col-span-2'; // 부산 자갈치
              } else if (index === 2) {
                gridSpan = 'lg:col-span-3'; // 거제
              } else if (index === 3) {
                gridSpan = 'lg:col-span-3'; // 경주
              } else if (index === 4) {
                gridSpan = 'lg:col-span-2'; // 주얼리 컬렉션
              } else if (index === 5) {
                gridSpan = 'lg:col-span-4'; // 쿠키 패키지
              } else if (index === 6) {
                gridSpan = 'lg:col-span-6'; // 캐릭터 카페 (가로 와이드)
              }
            } else {
              gridSpan = 'lg:col-span-3';
            }

            return (
              <div key={project.id} className={`${gridSpan} flex flex-col h-full`}>
                <PortfolioCard
                  item={project}
                  onClick={onPortfolioClick}
                  className="flex-1"
                />
                <p className="text-xs text-brand-text-sub mt-3 line-clamp-2 px-1 font-medium">
                  {project.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* 결과가 없을 때의 친절한 보조 뷰 */}
        {filteredProjects.length === 0 && (
          <div className="py-20 text-center bg-white rounded-sm border border-brand-border mt-6">
            <p className="text-sm md:text-base text-brand-text-sub font-medium mb-4">
              {searchQuery ? '검색 조건과 일치하는 프로젝트가 없습니다.' : '해당 카테고리의 대표 프로젝트가 아직 등록되지 않았습니다.'}
            </p>
            <button
              onClick={handleResetSearch}
              className="text-xs md:text-sm font-bold text-brand-primary hover:underline cursor-pointer"
            >
              전체 포트폴리오 및 검색 초기화
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
