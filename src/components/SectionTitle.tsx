import React from 'react';

interface SectionTitleProps {
  id?: string;
  engTitle: string;
  korTitle: string;
  description?: string;
  align?: 'left' | 'center';
}

export default function SectionTitle({
  id,
  engTitle,
  korTitle,
  description,
  align = 'center',
}: SectionTitleProps) {
  const isCenter = align === 'center';

  return (
    <div
      id={id}
      className={`mb-12 md:mb-16 flex flex-col ${
        isCenter ? 'items-center text-center' : 'items-start text-left'
      }`}
    >
      {/* 작은 영문 제목 (블루 포인트) */}
      <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 md:mb-3 block">
        {engTitle}
      </span>

      {/* 큼직하고 명확한 한글 타이틀 */}
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-brand-text leading-tight max-w-3xl">
        {korTitle}
      </h2>

      {/* 설명 문구 */}
      {description && (
        <p className="mt-4 text-sm sm:text-base text-brand-text-sub max-w-2xl leading-relaxed font-normal">
          {description}
        </p>
      )}
    </div>
  );
}
