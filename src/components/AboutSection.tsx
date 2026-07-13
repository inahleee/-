import React from 'react';
import { STATS_DATA } from '../data/siteContent';
import SectionTitle from './SectionTitle';
import { Award, Zap, Heart, CheckCircle } from 'lucide-react';

interface AboutSectionProps {
  id?: string;
  onNavigate: (target: string) => void;
}

export default function AboutSection({ id, onNavigate }: AboutSectionProps) {
  // 통계 아이템 맵핑
  // 지시사항: 숫자 placeholder 00+를 블루 컬러로 시각적으로 강조하고 옆에 '실제 회사 데이터로 교체 필요' 주석 배치
  const statsList = [
    {
      label: '프로젝트 진행 건수',
      value: STATS_DATA.projectsCount, // "90+" 형태의 placeholder 데이터
      desc: '다양한 업종의 맞춤형 브랜드 프로젝트',
      comment: '/* 실제 회사 데이터로 교체 필요 */'
    },
    {
      label: '개발 제품 수',
      value: STATS_DATA.productsCount, // "450+" 형태의 placeholder 데이터
      desc: '자체 기획 및 정밀 생산된 누적 피스 수',
      comment: '/* 실제 회사 데이터로 교체 필요 */'
    },
    {
      label: '협업 파트너',
      value: STATS_DATA.partnersCount, // "120+" 형태의 placeholder 데이터
      desc: '신뢰로 엮인 대기업, 지자체 및 캐릭터 IP 기업',
      comment: '/* 실제 회사 데이터로 교체 필요 */'
    },
    {
      label: '지역 한정 프로젝트',
      value: STATS_DATA.localProjectsCount, // "45+" 형태의 placeholder 데이터
      desc: '부산, 거제, 경주 등 로컬 브랜딩 에디션',
      comment: '/* 실제 회사 데이터로 교체 필요 */'
    }
  ];

  const brandCoreValues = [
    {
      icon: Award,
      title: '고객 신뢰 중심 공정',
      desc: '모든 샘플링 및 마감 상태를 마이크론 단위로 현장 상주 검수합니다.'
    },
    {
      icon: Zap,
      title: '트렌디한 감각과 실용성',
      desc: '소장 욕구를 자극하는 세련된 라이프스타일 굿즈를 지향합니다.'
    },
    {
      icon: Heart,
      title: '스토리텔링 결합',
      desc: '단순 제작을 넘어 브랜드 고유 철학과 지역 서사를 제품에 수놓습니다.'
    }
  ];

  return (
    <section id={id} className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 섹션 전체 그리드 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* 왼쪽: 브랜드 스토리 및 핵심 가치 (lg:col-span-7) */}
          <div className="lg:col-span-7">
            {/* 영문/한글 타이틀 */}
            <div className="mb-8 text-left">
              <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
                ABOUT SINKI
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-brand-text leading-tight max-w-2xl">
                좋은 굿즈는 캐릭터를 담는 것에서 끝나지 않습니다.
              </h2>
            </div>

            {/* 브랜드 에세이 본문 */}
            <div className="space-y-4 text-sm sm:text-base text-brand-text-sub leading-relaxed font-normal max-w-xl">
              <p>
                신기유통 <strong className="text-brand-text font-semibold">SINKI</strong>는 캐릭터와 지역이 가진 깊은 이야기를 이해하고, 소비자가 실제로 갖고 싶어 하며 오랫동안 간직하는 감도 높은 실물 제품으로 온전히 연결합니다.
              </p>
              <p>
                기획, 디자인, 샘플 제작, 고도화된 생산 및 촘촘한 품질 관리 전 과정에 이르기까지, 각 공정별 완성도를 정교하고 꼼꼼하게 통합 매니지먼트하여 클라이언트가 완전히 안심할 수 있는 파트너십을 완성합니다.
              </p>
            </div>

            {/* 브랜드 삼각 코어 밸류 */}
            <div className="mt-10 space-y-6">
              {brandCoreValues.map((value, idx) => {
                const Icon = value.icon;
                return (
                  <div key={idx} className="flex gap-4 items-start max-w-xl">
                    <div className="w-10 h-10 rounded-sm bg-brand-surface-blue flex items-center justify-center text-brand-primary shrink-0 border border-brand-primary-light">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-brand-text mb-1">
                        {value.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed">
                        {value.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 오른쪽: 통계 그리드 대쉬보드 (lg:col-span-5) */}
          <div className="lg:col-span-5 bg-brand-surface rounded-sm border border-brand-border p-8 md:p-10 shadow-xs relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary-light/30 rounded-full blur-2xl pointer-events-none" />
            
            <h3 className="text-sm font-extrabold tracking-widest text-brand-text uppercase border-b border-brand-border pb-3 mb-8 flex items-center justify-between">
              <span>SINKI CORE TRACKS</span>
              <span className="text-[10px] font-semibold text-brand-primary font-mono">B2B RELIABLE SUCCESS</span>
            </h3>

            {/* 통계 카드 2x2 그리드 */}
            <div className="grid grid-cols-2 gap-6 md:gap-8">
              {statsList.map((stat, idx) => {
                return (
                  <div key={idx} className="flex flex-col">
                    {/* 수치 데이터 (블루 포인트 및 placeholder) */}
                    <span className="text-3xl sm:text-4xl font-black text-brand-primary tracking-tight font-mono mb-1">
                      {stat.value}
                    </span>
                    {/* 데이터 라벨 */}
                    <span className="text-xs sm:text-sm font-bold text-brand-text mb-1">
                      {stat.label}
                    </span>
                    {/* 서브 설명 */}
                    <span className="text-[10.5px] sm:text-xs text-brand-text-sub leading-relaxed">
                      {stat.desc}
                    </span>
                    {/* 실제 데이터 교체 필요 코드 주석 주해 (클라이언트용으로 회색 작게 표기) */}
                    <span className="text-[8px] font-mono text-brand-text-sub/40 mt-1 select-none">
                      {stat.comment}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 하단 제작 문의 유도 마이크로 CTA */}
            <div className="mt-10 pt-6 border-t border-brand-border flex items-center justify-between flex-wrap gap-4">
              <p className="text-xs text-brand-text-sub leading-relaxed">
                신기유통은 실시간 협업 통계 관리를<br />
                통해 최상의 안전 납품률을 유지합니다.
              </p>
              <button
                onClick={() => onNavigate('contact')}
                className="text-xs font-bold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 group transition-all duration-300 cursor-pointer"
              >
                <span>제작 문의하기</span>
                <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
