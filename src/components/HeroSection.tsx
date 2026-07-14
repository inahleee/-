import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

interface HeroSectionProps {
  id?: string;
  onNavigate: (target: string) => void;
}

export default function HeroSection({ id, onNavigate }: HeroSectionProps) {
  const { heroSlides } = useData();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // 5초마다 슬라이드 자동 전환
  useEffect(() => {
    if (!heroSlides || heroSlides.length === 0) return;
    if (!isHovered) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
      }, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isHovered, heroSlides]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!heroSlides || heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!heroSlides || heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleImageError = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: false }));
  };

  if (!heroSlides || heroSlides.length === 0) return null;

  return (
    <section
      id={id}
      className="relative w-full h-[85vh] min-h-[580px] md:h-[90vh] bg-brand-surface overflow-hidden pt-[65px] md:pt-[77px] select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 슬라이드 아이템들 */}
      {heroSlides.map((slide, index) => {
        const isActive = index === currentSlide;
        const imgLoaded = loadedImages[slide.id] ?? true; // 기본적으로 load 된다고 가정하고 에러나면 false로

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 w-full h-full flex items-center transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* 배경 이미지 또는 플레이스홀더 */}
            <div className="absolute inset-0 w-full h-full">
              {imgLoaded ? (
                <img
                  src={slide.imagePath}
                  alt={slide.alt}
                  onLoad={() => handleImageLoad(slide.id)}
                  onError={() => handleImageError(slide.id)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover brightness-95"
                />
              ) : null}

              {/* 이미지 로드 실패 시 or 실제 로드 전 표시될 우아하고 모던한 그라데이션 플레이스홀더 */}
              {!imgLoaded && (
                <div className="w-full h-full bg-gradient-to-tr from-[#F4F7FF] via-[#EAF1FF] to-[#D9E6FF] flex items-center justify-center relative">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#2F6BFF_1px,transparent_1px)] [background-size:16px_16px]"></div>
                  <div className="text-center p-8 bg-white/40 backdrop-blur-md rounded-2xl border border-brand-primary/10 max-w-md mx-6 shadow-sm">
                    <span className="text-[10px] md:text-xs font-black text-brand-primary tracking-widest uppercase mb-1 block">
                      IMAGE PLACEHOLDER
                    </span>
                    <h4 className="text-sm md:text-base font-bold text-brand-text mb-2">
                      {slide.title}
                    </h4>
                    <p className="text-xs text-brand-text-sub leading-relaxed mb-4">
                      {slide.imagePath} 경로에 대표 이미지를 등록해 주세요.
                    </p>
                    <div className="inline-block px-3 py-1 bg-brand-primary text-white text-[10px] md:text-xs font-bold rounded-full">
                      대표 이미지 교체 영역
                    </div>
                  </div>
                </div>
              )}

              {/* 반투명 블랙 마스크 및 화이트 오버레이 (텍스트 가독성 최적화) */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#F6F7F9] via-[#F6F7F9]/90 to-transparent"></div>
            </div>

            {/* 텍스트 컨텐츠 영역 (데스크톱 최대 너비 1280px) */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 md:px-8 flex items-center">
              <div className="max-w-2xl text-left animate-fade-in-up">
                {/* 작은 영문 문구 */}
                <span className="inline-block px-3 py-1 bg-brand-primary-light text-brand-primary text-xs font-bold tracking-widest uppercase rounded-sm mb-4 md:mb-5 border border-brand-primary-light">
                  SINKI GOODS & BRAND SOLUTION
                </span>

                {/* 메인 문구 */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-brand-text tracking-tight leading-[1.15] mb-4">
                  {slide.subtitle}
                </h1>

                {/* 서브 문구 및 설명 */}
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-brand-primary mb-3 leading-snug">
                  {slide.title}
                </h2>
                <p className="text-sm sm:text-base text-brand-text-sub font-medium leading-relaxed max-w-xl mb-8">
                  {slide.description}
                </p>

                {/* 버튼 2개 */}
                <div className="flex flex-wrap gap-3 sm:gap-4">
                  <PrimaryButton
                    variant="primary"
                    onClick={() => onNavigate('contact')}
                  >
                    제작 문의하기
                  </PrimaryButton>
                  <PrimaryButton
                    variant="secondary"
                    onClick={() => onNavigate('portfolio')}
                  >
                    포트폴리오 보기
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* 좌우 이동 화살표 컨트롤 */}
      <button
        onClick={handlePrev}
        className="absolute top-1/2 left-4 md:left-8 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/85 hover:bg-white border border-brand-border text-brand-text hover:text-brand-primary hover:scale-105 active:scale-95 shadow-md transition-all duration-300 cursor-pointer hidden sm:flex"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 h-6" />
      </button>
      <button
        onClick={handleNext}
        className="absolute top-1/2 right-4 md:right-8 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/85 hover:bg-white border border-brand-border text-brand-text hover:text-brand-primary hover:scale-105 active:scale-95 shadow-md transition-all duration-300 cursor-pointer hidden sm:flex"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 md:w-6 h-6" />
      </button>

      {/* 하단 Pagination Bar Indicators */}
      <div className="absolute bottom-8 right-6 md:right-12 z-20 flex items-center gap-2">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-1 transition-all duration-500 cursor-pointer ${
              index === currentSlide
                ? 'w-10 bg-brand-primary'
                : 'w-10 bg-[#E4E7EC] hover:bg-brand-text/20'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
