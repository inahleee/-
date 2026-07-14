import React from 'react';
import { useData } from '../context/DataContext';
import PortfolioCard from './PortfolioCard';

interface PortfolioPreviewProps {
  onPortfolioClick: (slug: string) => void;
  onNavigate: (target: string) => void;
}

export default function PortfolioPreview({ onPortfolioClick, onNavigate }: PortfolioPreviewProps) {
  const { portfolioItems } = useData();

  // 추천 프로젝트 4종 슬러그 필터링
  const recommendedSlugs = [
    'busan-train-edition',
    'busan-jagalchi-edition',
    'geoje-edition',
    'gyeongju-edition',
  ];

  // 추천 프로젝트만 데이터 추출
  const recommendedProjects = portfolioItems.filter((project) =>
    recommendedSlugs.includes(project.slug)
  );

  // If recommended is empty (e.g. user deleted standard slugs), show first 4 items
  const displayProjects = recommendedProjects.length > 0 
    ? recommendedProjects 
    : portfolioItems.slice(0, 4);

  return (
    <section className="py-24 md:py-32 bg-white border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 헤더 */}
        <div className="mb-16 text-center">
          <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
            SELECTED PORTFOLIO
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-text max-w-2xl mx-auto leading-tight">
            성공 사례로 증명하는<br />고품격 브랜드 굿즈 솔루션
          </h2>
        </div>

        {/* 대칭 그리드 카드 보드 (정돈된 레이아웃) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-16">
          {displayProjects.map((project, idx) => (
            <div key={project.id} className="flex flex-col h-full">
              <PortfolioCard
                item={project}
                onClick={onPortfolioClick}
                className="flex-1"
              />
              {/* 한 줄 설명 추가 */}
              <p className="text-xs text-brand-text-sub mt-3 line-clamp-2 px-1 font-medium">
                {project.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* CTA 버튼 */}
        <div className="text-center">
          <button
            onClick={() => onNavigate('portfolio')}
            className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-lg shadow-blue-100 hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            <span>VIEW ALL PROJECTS</span>
            <span className="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
          </button>
        </div>

      </div>
    </section>
  );
}
