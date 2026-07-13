import React, { useState } from 'react';
import { PortfolioItem } from '../types';
import { ArrowUpRight } from 'lucide-react';

interface PortfolioCardProps {
  id?: string;
  item: PortfolioItem;
  onClick: (slug: string) => void;
  className?: string;
}

export default function PortfolioCard({
  id,
  item,
  onClick,
  className = '',
}: PortfolioCardProps) {
  const [imgError, setImgError] = useState(false);

  // 카테고리 뱃지 컬러 매핑
  const categoryColorMap = {
    'CHARACTER GOODS': 'text-purple-600 bg-purple-50 border-purple-100',
    'LOCAL EDITION': 'text-blue-600 bg-blue-50 border-blue-100',
    'PACKAGE': 'text-amber-600 bg-amber-50 border-amber-100',
    'JEWELRY': 'text-rose-600 bg-rose-50 border-rose-100',
    'SPACE': 'text-emerald-600 bg-emerald-50 border-emerald-100',
  };

  return (
    <div
      id={id}
      onClick={() => onClick(item.slug)}
      className={`group bg-white rounded-sm border border-brand-border overflow-hidden shadow-xs hover:shadow-lg hover:shadow-blue-100 hover:border-brand-primary/30 transition-all duration-500 cursor-pointer flex flex-col h-full ${className}`}
    >
      {/* 이미지 영역 */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-brand-surface border-b border-brand-border">
        {!imgError ? (
          <img
            src={item.bgImage}
            alt={item.title}
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
          />
        ) : (
          /* 이미지 로딩 실패 시 노출할 세련된 그라데이션 플레이스홀더 */
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-brand-surface-blue to-brand-primary-light text-center transition-all duration-500 group-hover:from-brand-primary-light group-hover:to-brand-surface-blue relative">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary/70 mb-1">
              {item.category}
            </span>
            <span className="text-sm font-medium text-brand-text mb-3">
              {item.title}
            </span>
            <div className="px-3 py-1 bg-white/80 backdrop-blur-xs rounded-sm border border-brand-primary/10 text-xs text-brand-primary-dark font-medium shadow-2xs">
              대표 이미지 교체 영역
            </div>
            {/* 우측 상단 모던 화살표 아이콘 */}
            <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-xs text-brand-primary">
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        )}
      </div>

      {/* 텍스트 내용 영역 */}
      <div className="p-6 flex flex-col flex-1">
        {/* 카테고리 태그 */}
        <div className="mb-3">
          <span
            className={`inline-block px-2.5 py-1 text-[10px] font-black rounded-sm border ${
              categoryColorMap[item.category] || 'text-brand-primary bg-brand-primary-light border-brand-primary-light'
            }`}
          >
            {item.category}
          </span>
        </div>

        {/* 프로젝트명 */}
        <h3 className="text-lg sm:text-xl font-bold text-brand-text mb-2 tracking-tight group-hover:text-brand-primary transition-colors duration-300">
          {item.title}
        </h3>

        {/* 한 줄 설명 */}
        <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed mb-6 line-clamp-2 flex-1">
          {item.subtitle}
        </p>

        {/* VIEW PROJECT 링크 버튼 */}
        <div className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-text group-hover:text-brand-primary transition-colors duration-300 mt-auto">
          <span>VIEW PROJECT</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </div>
  );
}
