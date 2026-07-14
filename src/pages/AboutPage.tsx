import React from 'react';
import { Award, Zap, Heart, CheckCircle2, Star, Users, ShieldAlert, ArrowRight } from 'lucide-react';
import { STATS_DATA } from '../data/siteContent';
import Counter from '../components/Counter';

interface AboutPageProps {
  onNavigate: (target: string) => void;
}

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const brandCoreValues = [
    {
      icon: Award,
      title: '고객 신뢰 중심 공정',
      desc: '모든 샘플링 및 마감 상태를 마이크론 단위로 현장 상주 검수하여 클라이언트의 비즈니스 리스크를 제로화합니다.'
    },
    {
      icon: Zap,
      title: '트렌디한 감각과 실용성',
      desc: '소장 욕구를 자극하고 팬덤을 움직이는 세련된 라이프스타일 굿즈와 실용적 기획 디자인을 지향합니다.'
    },
    {
      icon: Heart,
      title: '스토리텔링 결합',
      desc: '단순 대량 제작을 넘어 브랜드의 고유 철학과 지역의 숨겨진 서사를 제품에 수놓아 완성도를 극대화합니다.'
    }
  ];

  const capabilities = [
    { step: '01', name: 'IP 분석 & 굿즈 기획', desc: '캐릭터 브랜드 스토리와 팬덤의 구매 행태를 철저히 프로파일링하여 최적의 제품 라인업을 개발합니다.' },
    { step: '02', name: '감도 높은 2D/3D 디자인', desc: '실물 제작 시 오류가 없도록 정교한 2D 비주얼 렌더링 및 패키징 시안을 완성도 높게 제공합니다.' },
    { step: '03', name: '현장 친화적 정밀 샘플링', desc: '해외 파트너십 공장과의 다이렉트 소통을 통해 자수, 형태감, 색감을 미세 조정하는 1차 샘플링을 수행합니다.' },
    { step: '04', name: '철저한 양산 및 현장 상주 검수', desc: '대량 양산 돌입 시 원단 선택부터 포장 공정까지 당사 검수 전문 인력이 직접 현장 투입되어 상주 검사합니다.' },
    { step: '05', name: '인증 및 안전 납품 유통', desc: '유해성 시험 성적 및 KC 적합성 인증 과정을 성실히 대행하며, 안전 포장 후 지정 창고로 직송 납품합니다.' }
  ];

  const strengths = [
    {
      icon: Star,
      title: '10년 이상 축적된 B2B 최적 비즈니스',
      desc: '대기업, 지자체, 공공기관과의 풍부한 계약 이력 및 굿즈 생산 대행 레퍼런스로 고도화된 안심 솔루션을 제공합니다.'
    },
    {
      icon: Users,
      title: '현지 직접 소싱 및 유통 마진 제로',
      desc: '검증된 다수의 글로벌 친환경 제조사들과 다이렉트 계약을 맺고 운영하여 불필요한 중간 마진을 줄이고 고품질을 지킵니다.'
    },
    {
      icon: ShieldAlert,
      title: '엄격한 전수 위해성 품질 검사',
      desc: '봉제 완구 및 키링 제품의 KC 어린이 안전 인증, 유해 성분 성적서 획득을 사전 체크하여 브랜드 평판을 완벽하게 보호합니다.'
    }
  ];

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-white animate-fade-in-up">
      {/* 1. 페이지 타이틀 배너 */}
      <div className="bg-brand-surface border-y border-brand-border py-16 md:py-20 mb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
            ABOUT SINKI
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-brand-text tracking-tight mb-4">
            회사 소개
          </h1>
          <p className="text-sm sm:text-base text-brand-text-sub max-w-2xl leading-relaxed font-medium">
            우리는 브랜드의 감정과 아이디어를 오랫동안 소장하고 싶은 명품 굿즈로 직조하는 통합 기획 생산 파트너, 신기유통입니다.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* 2. 회사 소개 디테일 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-24">
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight mb-6">
              아이디어가 오래 기억되는<br />감도 높은 굿즈의 모든 여정을 설계합니다.
            </h2>
            <div className="space-y-6 text-sm sm:text-base text-brand-text-sub leading-relaxed font-medium">
              <p>
                신기유통(<strong className="text-brand-text font-semibold">SINKI</strong>)은 2012년 설립 이래, 단순히 시안을 복제해 내는 평범한 납품 대행사를 넘어, 클라이언트사의 독창적인 IP와 숨겨진 아이덴티티를 온전히 연구하여 소비자가 열광하는 ‘스토리텔링형 프리미엄 굿즈’를 시장에 안전하게 정착시켜 왔습니다.
              </p>
              <p>
                우리는 제품 기획, 라이프스타일 디자인 트렌드 리서치, 정밀 샘플 개발, 철저한 생산 소싱, 패키징 가이드라인 제시, 유해 유해 물질 KC 인증 통과, 최종 물류 배송에 이르기까지 전 공정을 올인원으로 책임지는 완벽한 B2B 비즈니스 인프라를 가동 중입니다.
              </p>
              <p>
                클라이언트사가 캐릭터 기획과 브랜드 홍보 전략에 온전히 에너지를 집중하실 수 있도록, 머리 아프고 복잡한 금형 개발, 원자재 조율, 유통 납기 지연 리스크 방지는 모두 신기유통의 베테랑 실무팀이 대신하여 꼼꼼하고 탄탄하게 컨트롤할 것을 약속드립니다.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-brand-surface rounded-sm border border-brand-border p-8 relative overflow-hidden flex flex-col justify-between shadow-xs">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary-light/30 rounded-full blur-2xl pointer-events-none" />
              <h3 className="text-xs font-extrabold tracking-widest text-brand-primary uppercase font-mono border-b border-brand-border pb-3 mb-6">
                SINKI AT A GLANCE
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-brand-border/40">
                  <span className="text-xs sm:text-sm font-bold text-brand-text">회사명</span>
                  <span className="text-xs sm:text-sm text-brand-text-sub font-medium">신기유통 (SINKI)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-brand-border/40">
                  <span className="text-xs sm:text-sm font-bold text-brand-text">주요 제공 솔루션</span>
                  <span className="text-xs sm:text-sm text-brand-text-sub font-medium text-right">캐릭터 인형, 리빙, 패키지 기획 생산</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-brand-border/40">
                  <span className="text-xs sm:text-sm font-bold text-brand-text">B2B 누적 파트너</span>
                  <span className="text-xs sm:text-sm text-brand-primary font-mono font-bold">
                    <Counter target={parseInt(STATS_DATA.partnersCount) || 120} suffix=" 곳 이상" />
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-brand-border/40">
                  <span className="text-xs sm:text-sm font-bold text-brand-text">누적 생산 제품 수</span>
                  <span className="text-xs sm:text-sm text-brand-primary font-mono font-bold">
                    <Counter target={parseInt(STATS_DATA.productsCount) || 450} suffix=" 개 이상" />
                  </span>
                </div>
              </div>

              <div className="mt-8 p-4 bg-white/90 border border-brand-border rounded-sm text-[10.5px] text-brand-text-sub leading-relaxed font-medium">
                ※ 신기유통은 안전한 계약 이행과 철저한 전수 검사 원칙 하에 정직한 납기 관리를 준수합니다.
              </div>
            </div>
          </div>
        </div>

        {/* 3. 신기유통이 중요하게 생각하는 가치 */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
              OUR CORE VALUES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
              신기유통이 수호하는 세 가지 타협 없는 가치
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {brandCoreValues.map((value, idx) => {
              const Icon = value.icon;
              return (
                <div key={idx} className="bg-brand-surface p-8 rounded-sm border border-brand-border hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-sm bg-white border border-brand-border flex items-center justify-center text-brand-primary mb-6">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black text-brand-text mb-3">
                    {value.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
                    {value.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. 기획부터 납품까지 진행할 수 있는 역량 */}
        <div className="mb-24 bg-brand-surface rounded-sm border border-brand-border p-8 md:p-12">
          <div className="max-w-3xl mb-12">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
              TOTAL CAPABILITIES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight mb-4">
              아이디어 기획부터 현장 납품 유통까지 관통하는 원스톱 전문 역량
            </h2>
            <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
              각 단계별로 세분화된 전문가들의 매니지먼트를 통해 굿즈의 품격을 다지고 지연 사고를 방지합니다.
            </p>
          </div>
          <div className="space-y-4">
            {capabilities.map((cap, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white border border-brand-border rounded-sm hover:border-brand-primary/30 transition-colors">
                <span className="text-lg font-black font-mono text-brand-primary italic">
                  {cap.step}
                </span>
                <div className="sm:w-1/4 shrink-0">
                  <h3 className="text-xs sm:text-sm font-extrabold text-brand-text">
                    {cap.name}
                  </h3>
                </div>
                <div className="flex-1">
                  <p className="text-[11px] sm:text-xs text-brand-text-sub leading-relaxed font-medium">
                    {cap.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. 회사의 강점 */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-2 block">
              WHY SINKI
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
              수많은 대기업 및 지자체가 신기유통을 고집하는 이유
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {strengths.map((str, idx) => {
              const Icon = str.icon;
              return (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-sm bg-brand-surface-blue flex items-center justify-center text-brand-primary shrink-0 border border-brand-primary-light">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-brand-text mb-2">
                      {str.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-text-sub leading-relaxed font-medium">
                      {str.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. 회사 이미지 영역 */}
        <div className="mb-24">
          <div className="aspect-16/7 w-full rounded-sm bg-gradient-to-br from-[#FAF9FC] to-[#EFF4FF] border border-brand-border p-8 md:p-12 relative overflow-hidden flex flex-col justify-between shadow-xs">
            {/* 백그라운드 디자인 */}
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#2F6BFF_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
            
            <div className="relative z-10 flex justify-between items-start">
              <span className="text-[10px] font-extrabold tracking-widest text-brand-primary uppercase font-mono bg-white px-2 py-1 rounded-sm border border-brand-primary/10 shadow-3xs">
                OFFICE & FACTORY MOOD
              </span>
              <span className="text-xs font-mono font-bold text-brand-primary">100% RELIABLE OPERATION</span>
            </div>

            <div className="relative z-10 my-10 text-center max-w-xl mx-auto">
              <h3 className="text-lg md:text-xl font-bold text-brand-text mb-2">신기유통 서울 오피스 및 정밀 가공 현장</h3>
              <p className="text-xs text-brand-text-sub leading-relaxed font-medium">
                우리는 매 제품 출고 마다 글로벌 제조 표준 검수 프로세스를 거쳐 100% 무하자 인도를 지향하고 있습니다.
              </p>
            </div>

            <div className="relative z-10 flex justify-center">
              <div className="px-4 py-2 bg-white/95 backdrop-blur-xs rounded-sm border border-brand-primary/20 text-xs text-brand-primary-dark font-medium shadow-2xs">
                서울 쇼룸 & 글로벌 협력 생산 시설 포토 교체 영역
              </div>
            </div>
          </div>
        </div>

        {/* 7. 포트폴리오 또는 문의 연결 CTA */}
        <div className="border border-brand-border bg-brand-surface rounded-sm p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-brand-primary-light/20 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-text tracking-tight mb-4">
            성공적인 비즈니스 굿즈 개발, 신기유통이 확실한 성공 경로를 제안합니다.
          </h2>
          <p className="text-xs sm:text-sm text-brand-text-sub mb-8 max-w-xl mx-auto leading-relaxed font-medium">
            우리는 부산, 거제, 경주 등 다양한 브랜드 굿즈 제작에 성공한 실전 역량을 갖추고 있습니다. 지금 견적 요청을 접수하시면 24시간 이내에 굿즈 전담 컨설턴트가 성심껏 안내해 드립니다.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={() => onNavigate('contact')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-primary-hover shadow-lg shadow-blue-100 transition-all cursor-pointer"
            >
              <span>맞춤형 굿즈 제작 문의</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('portfolio')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white border border-brand-border text-brand-text text-xs sm:text-sm font-bold tracking-wider hover:bg-brand-surface hover:border-brand-primary/40 transition-all cursor-pointer"
            >
              <span>전체 포트폴리오 검토</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
