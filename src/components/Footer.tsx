import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { ArrowUp, X } from 'lucide-react';

interface FooterProps {
  id?: string;
  onNavigate: (target: string) => void;
}

export default function Footer({ id, onNavigate }: FooterProps) {
  const { companyInfo } = useData();
  const [modalContent, setModalContent] = useState<string | null>(null);
  
  // 맨 위로 가기 핸들러
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id={id} className="bg-brand-text text-white py-16 md:py-20 border-t border-brand-primary-dark">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 상단 레이아웃: 로고, 요약, 네비게이션 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12 md:pb-16 border-b border-white/10">
          
          {/* 로고 및 브랜딩 블록 (md:col-span-5) */}
          <div className="md:col-span-5 flex flex-col items-start">
            <div
              onClick={() => onNavigate('hero')}
              className="cursor-pointer group flex flex-col justify-center select-none mb-4"
            >
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black tracking-wider text-white group-hover:text-brand-primary transition-colors duration-300">
                  SINKI
                </span>
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full" />
              </div>
              <span className="text-[9px] font-bold text-white/40 tracking-widest leading-none mt-0.5">
                신기유통
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/60 leading-relaxed max-w-sm mb-6">
              {companyInfo?.about || '신기유통 SINKI는 아이디어가 사람들에게 평생 기억되는 아름답고 가치 있는 굿즈로 영글어가도록 기획부터 생산, 유통까지 전방위로 케어하는 고감도 B2B 굿즈 생산 전문 파트너입니다.'}
            </p>

            {/* 맨 위로 가기 버튼 (우하단 둥근 원형 버튼 느낌으로 우수한 UX 제공) */}
            <button
              onClick={handleScrollToTop}
              className="inline-flex items-center gap-2 text-xs font-bold text-white/40 hover:text-brand-primary transition-colors duration-300 group cursor-pointer focus:outline-none"
            >
              <span>BACK TO TOP</span>
              <div className="w-8 h-8 rounded-sm border border-white/10 group-hover:border-brand-primary group-hover:bg-brand-primary/10 flex items-center justify-center transition-all">
                <ArrowUp className="w-4 h-4 text-white/60 group-hover:text-brand-primary" />
              </div>
            </button>
          </div>

          {/* 빈 여백 블록 (md:col-span-1) */}
          <div className="hidden md:block md:col-span-2"></div>

          {/* 메뉴 바로가기 블록 (md:col-span-2) */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-extrabold tracking-widest uppercase text-brand-primary mb-4 font-mono">
              NAVIGATION
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-semibold">
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="text-white/60 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary"
                >
                  회사 소개 (ABOUT)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('business')}
                  className="text-white/60 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary"
                >
                  주요 사업 (BUSINESS)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('portfolio')}
                  className="text-white/60 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary"
                >
                  프로젝트 (PORTFOLIO)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('process')}
                  className="text-white/60 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary"
                >
                  생산 공정 (PROCESS)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('admin')}
                  className="text-white/40 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary text-xs flex items-center gap-1 font-mono tracking-tight"
                >
                  <span>ADMIN PANEL</span>
                  <span className="text-[9px] bg-white/10 px-1 rounded-xs">SYS</span>
                </button>
              </li>
            </ul>
          </div>

          {/* 유용한 문의 채널 바로가기 (md:col-span-3) */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold tracking-widest uppercase text-brand-primary mb-4 font-mono">
              GET IN TOUCH
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-semibold">
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="text-white/60 hover:text-brand-primary transition-colors duration-200 cursor-pointer text-left focus-visible:text-brand-primary"
                >
                  제작 및 견적 문의하기
                </button>
              </li>
              <li className="text-white/40 leading-relaxed text-[11px] sm:text-xs">
                업무 제휴 및 카탈로그 요청은 대표 이메일로 상담서를 송부해 주세요.
              </li>
            </ul>
          </div>

        </div>

        {/* 하단 레이아웃: 법인 정보, 약관 및 특허, 저작권 표기 */}
        <div className="pt-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          
          {/* 회사 법인 및 등록 법적 정보 목록 */}
          <div className="space-y-2 text-[11px] sm:text-xs text-white/40 leading-relaxed">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span>상호명: {companyInfo?.name || '신기유통 (SINKI)'}</span>
              <span>대표자: {companyInfo?.ceo || '홍길동'}</span>
              <span>사업자등록번호: {companyInfo?.businessNumber || '000-00-00000'}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span>본사 주소: {companyInfo?.address || '서울특별시 마포구 어딘가로 123'}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span>대표 연락처: {companyInfo?.phone || '02-000-0000'}</span>
              <span>대표 이메일: {companyInfo?.email || 'contact@sinki-goods.com'}</span>
            </div>
          </div>

          {/* 오른쪽: 이용약관, 저작권, 약관선언 */}
          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
            {/* 약관 바로가기 */}
            <div className="flex gap-4 text-xs font-bold">
              <a
                href="#privacy"
                onClick={(e) => { 
                  e.preventDefault(); 
                  setModalContent('개인정보처리방침: 신기유통은 고객사의 소중한 문의 양식 및 개인 식별 정보를 B2B 견적 상담 대응 목적으로만 안전하게 보관하며 제3자에게 절대 유출하지 않습니다.'); 
                }}
                className="text-white/40 hover:text-brand-primary transition-colors duration-200"
              >
                개인정보처리방침
              </a>
              <span className="text-white/10">|</span>
              <a
                href="#terms"
                onClick={(e) => { 
                  e.preventDefault(); 
                  setModalContent('이용약관: 신기유통의 모든 캐릭터 굿즈 제작 및 대행 유통 거래는 성실 계약 및 사전 샘플링 전수 검사 하에 철저하게 합의된 안전 인도 일정에 따라 이행됩니다.'); 
                }}
                className="text-white/40 hover:text-brand-primary transition-colors duration-200"
              >
                이용약관
              </a>
            </div>

            {/* 저작권 선언 */}
            <p className="text-[11px] text-white/30 font-mono">
              Copyright &copy; SINKI. All rights reserved.
            </p>
          </div>

        </div>

      </div>

      {/* iframe에 안전하고 세련된 인앱 약관 뷰어 모달 */}
      {modalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/80 backdrop-blur-xs">
          <div className="bg-white text-brand-text w-full max-w-md p-6 rounded-sm border border-brand-border shadow-2xl relative animate-fade-in-up">
            <button
              onClick={() => setModalContent(null)}
              className="absolute top-4 right-4 text-brand-text-sub/50 hover:text-brand-text cursor-pointer p-1 rounded-sm"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-extrabold tracking-wider text-brand-primary font-mono mb-4">
              SINKI LEGAL VIEW
            </h3>
            <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed whitespace-pre-wrap font-medium">
              {modalContent}
            </p>
            <div className="mt-6 text-right">
              <button
                onClick={() => setModalContent(null)}
                className="px-4 py-2 rounded-sm bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-bold transition-all cursor-pointer"
              >
                확인 완료
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
