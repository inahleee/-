import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, MessageSquare } from 'lucide-react';

interface HeaderProps {
  id?: string;
  currentView: 'home' | 'about' | 'business' | 'portfolio' | 'contact' | 'detail';
  isContactOpen: boolean;
  onNavigate: (target: string) => void;
}

export default function Header({
  id,
  currentView,
  isContactOpen,
  onNavigate,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null);

  // 스크롤 감지
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ESC 키 클릭 시 모바일 메뉴 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  // 바깥 영역 클릭 시 모바일 메뉴 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
          isMobileMenuOpen &&
          mobileMenuRef.current &&
          !mobileMenuRef.current.contains(e.target as Node) &&
          hamburgerButtonRef.current &&
          !hamburgerButtonRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  // 메뉴 항목 정의 - ABOUT, BUSINESS, PORTFOLIO, CONTACT만 표시
  const menuItems = [
    { label: 'ABOUT', target: 'about' },
    { label: 'BUSINESS', target: 'business' },
    { label: 'PORTFOLIO', target: 'portfolio' },
    { label: 'CONTACT', target: 'contact' },
  ];

  const handleMenuClick = (target: string) => {
    setIsMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header
      id={id}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-brand-border py-4 shadow-xs'
          : 'bg-transparent py-5 md:py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8 flex items-center justify-between">
        {/* 왼쪽: 로고 영역 */}
        <div
          onClick={() => onNavigate('home')}
          className="cursor-pointer group flex flex-col justify-center select-none"
        >
          <div className="flex items-baseline gap-1">
            <span className="text-xl md:text-2xl font-black tracking-tighter text-brand-text group-hover:text-brand-primary transition-colors duration-300">
              SINKI
            </span>
          </div>
          <span className="text-[9px] md:text-[10px] font-medium text-brand-text-sub tracking-widest leading-none mt-[-4px]">
            신기유통
          </span>
        </div>

        {/* 가운데: 데스크톱 메뉴 */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10">
          {menuItems.map((item) => {
            // 활성화 조건 명시
            let isActive = false;
            if (item.target === 'about') {
              isActive = currentView === 'about';
            } else if (item.target === 'business') {
              isActive = currentView === 'business';
            } else if (item.target === 'portfolio') {
              isActive = currentView === 'portfolio' || currentView === 'detail';
            } else if (item.target === 'contact') {
              isActive = currentView === 'contact';
            }

            return (
              <button
                key={item.target}
                onClick={() => handleMenuClick(item.target)}
                className={`text-sm font-semibold tracking-wider transition-all duration-300 relative py-1 cursor-pointer focus-visible:text-brand-primary ${
                  isActive
                    ? 'text-brand-primary font-bold'
                    : 'text-brand-text hover:text-brand-primary'
                }`}
              >
                {item.label}
                {/* 활성화 메뉴 하단 라인 효과 */}
                <span
                  className={`absolute bottom-0 left-0 h-0.5 bg-brand-primary transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* 오른쪽: 문의하기 버튼 & 모바일 햄버거 버튼 */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate('contact')}
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-primary text-white text-xs md:text-sm font-bold tracking-wider hover:bg-brand-primary-hover active:scale-95 transition-all duration-300 cursor-pointer shadow-lg shadow-blue-100"
          >
            <MessageSquare className="w-4 h-4" />
            <span>제작 문의하기</span>
          </button>

          {/* 모바일 햄버거 메뉴 버튼 */}
          <button
            ref={hamburgerButtonRef}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 -mr-2 text-brand-text hover:text-brand-primary md:hidden cursor-pointer focus:outline-none"
            aria-label="Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* 모바일 전체화면/오른쪽 드로어 메뉴 */}
      <div
        ref={mobileMenuRef}
        className={`fixed top-[65px] md:top-[77px] right-0 w-72 h-[calc(100vh-65px)] bg-white border-l border-brand-border shadow-2xl z-40 transform transition-transform duration-300 ease-out md:hidden flex flex-col justify-between ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-6 py-8 flex flex-col gap-6">
          <p className="text-[10px] font-bold text-brand-text-sub tracking-widest uppercase border-b border-brand-border pb-2 mb-2">
            SINKI MENU
          </p>
          {menuItems.map((item) => {
            let isActive = false;
            if (item.target === 'about') {
              isActive = currentView === 'about';
            } else if (item.target === 'business') {
              isActive = currentView === 'business';
            } else if (item.target === 'portfolio') {
              isActive = currentView === 'portfolio' || currentView === 'detail';
            } else if (item.target === 'contact') {
              isActive = currentView === 'contact';
            }

            return (
              <button
                key={item.target}
                onClick={() => handleMenuClick(item.target)}
                className={`text-left text-base font-bold tracking-wider py-1 transition-colors duration-200 cursor-pointer ${
                  isActive ? 'text-brand-primary' : 'text-brand-text'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 모바일 하단 문의 버튼 */}
        <div className="p-6 border-t border-brand-border bg-brand-surface">
          <p className="text-xs text-brand-text-sub mb-3 leading-relaxed">
            캐릭터 굿즈 B2B 맞춤형 솔루션<br />
            신기유통과 지금 함께 시작해 보세요.
          </p>
          <button
            onClick={() => handleMenuClick('contact')}
            className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-brand-primary text-white text-sm font-bold tracking-wider hover:bg-brand-primary-hover active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>제작 문의하기</span>
          </button>
        </div>
      </div>
    </header>
  );
}
