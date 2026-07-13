import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../data/siteContent';
import SectionTitle from './SectionTitle';
import PortfolioCard from './PortfolioCard';
import { Search, X } from 'lucide-react';

interface FeaturedPortfolioProps {
  id?: string;
  onPortfolioClick: (slug: string) => void;
}

export default function FeaturedPortfolio({
  id,
  onPortfolioClick,
}: FeaturedPortfolioProps) {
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
    <section id={id} className="py-24 md:py-32 bg-brand-surface border-y border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* 섹션 타이틀 */}
        <SectionTitle
          engTitle="SELECTED PROJECTS"
          korTitle="신기유통이 완성한 프로젝트"
          description="단순히 단일 굿즈를 납품하는 것을 넘어, 지역성과 IP 고유의 스토리를 담은 제품, 패키지, 공간을 통합하여 가치 있는 브랜드 경험으로 설계한 대표 성공 사례들입니다."
        />

        {/* 굿즈 통합 검색 창 */}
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

        {/* 검색 결과 카운트 안내 (검색어가 있을 때만 표시) */}
        {searchQuery.trim() !== '' && (
          <div className="text-center -mt-6 mb-8">
            <p className="text-[11px] font-bold text-brand-text-sub/70">
              &lsquo;<span className="text-brand-primary">{searchQuery}</span>&rsquo; 검색 결과 : 총 <span className="text-brand-primary">{filteredProjects.length}</span>개의 프로젝트를 찾았습니다.
            </p>
          </div>
        )}

        {/* 필터 탭 바 - 모바일 가로 스크롤 가능하게 디자인 */}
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

        {/* 비대칭 에디토리얼 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 md:gap-8">
          {filteredProjects.map((project, index) => {
            // 필터링 모드이거나 검색어가 입력되었을 때는 레이아웃 안정을 위해 비대칭을 끄고 대칭으로 렌더링하고,
            // 아무 검색/필터가 없을 때(ALL)만 트렌디한 비대칭 에디토리얼 레이아웃 적용
            let gridSpan = 'lg:col-span-3'; // 기본 2열
            
            if (activeFilter === 'ALL' && searchQuery.trim() === '') {
              // ALL 필터 및 검색어 없을 때, 0번째(부산 트레인)와 5번째(쿠키 패키지) 등은 3칸(절반) 차지, 혹은 4칸/2칸 비대칭 설계
              if (index === 0) {
                gridSpan = 'lg:col-span-4'; // 부산 트레인 (크게 강조)
              } else if (index === 1) {
                gridSpan = 'lg:col-span-2'; // 부산 자갈치 (중간)
              } else if (index === 2) {
                gridSpan = 'lg:col-span-2'; // 거제 (중간)
              } else if (index === 3) {
                gridSpan = 'lg:col-span-4'; // 경주 (크게 강조)
              } else if (index === 4) {
                gridSpan = 'lg:col-span-3'; // 캐릭터 주얼리
              } else if (index === 5) {
                gridSpan = 'lg:col-span-3'; // 쿠키 패키지
              } else if (index === 6) {
                gridSpan = 'lg:col-span-6'; // 캐릭터 카페 (가로 100% 와이드 레이아웃)
              }
            } else {
              // 필터링/검색 활성화된 경우: 아이템 수가 달라지므로 균등 2단으로 보이게 세팅
              gridSpan = 'lg:col-span-3';
            }

            return (
              <div key={project.id} className={`${gridSpan} transition-all duration-500`}>
                <PortfolioCard item={project} onClick={onPortfolioClick} />
              </div>
            );
          })}
        </div>

        {/* 프로젝트가 없는 경우에 대한 예외 처리 */}
        {filteredProjects.length === 0 && (
          <div className="py-20 text-center bg-white rounded-sm border border-brand-border">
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
    </section>
  );
}
