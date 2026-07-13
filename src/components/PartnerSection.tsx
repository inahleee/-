import React from 'react';
import SectionTitle from './SectionTitle';

interface PartnerSectionProps {
  id?: string;
}

export default function PartnerSection({ id }: PartnerSectionProps) {
  // 실제 로고가 없을 때 교체 가능한 8개의 플레이스홀더 데이터 리스트 생성
  // 회색 로고 플레이스홀더를 미니멀하고 세련된 카드 형태로 배치
  const placeholderPartners = [
    { id: 'part-1', slotNum: '01', sub: 'IP BRAND SLOT' },
    { id: 'part-2', slotNum: '02', sub: 'LOCAL GOV SLOT' },
    { id: 'part-3', slotNum: '03', sub: 'CHARACTER PARTNER' },
    { id: 'part-4', slotNum: '04', sub: 'RETAIL CORPORATION' },
    { id: 'part-5', slotNum: '05', sub: 'F&B CORP SLOT' },
    { id: 'part-6', slotNum: '06', sub: 'ENTERTAINMENT CO' },
    { id: 'part-7', slotNum: '07', sub: 'MUSEUM PROJECT' },
    { id: 'part-8', slotNum: '08', sub: 'FASHION BRAND' }
  ];

  return (
    <section id={id} className="py-20 md:py-24 bg-white overflow-hidden border-t border-brand-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 섹션 타이틀 */}
        <SectionTitle
          engTitle="OUR PARTNERS"
          korTitle="다양한 브랜드와 프로젝트를 함께합니다"
          description="대기업 브랜드, 시/도 지방 자치단체, 글로벌 캐릭터 IP 소유권사 등 국내외 최정상의 파트너들과 한정판 굿즈의 새로운 가치를 끊임없이 탐구하고 완성해 갑니다."
        />

        {/* 흐르는 무한 루프 Marquee 보드 컨테이너 */}
        <div className="relative w-full mt-12 py-4 select-none overflow-hidden">
          {/* 가로 페이드 쉐도우 마스킹 가드 (좌우 양끝 흐림 효과로 고급화) */}
          <div className="absolute top-0 left-0 w-20 md:w-40 h-full bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 right-0 w-20 md:w-40 h-full bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          {/* Marquee 트랙 (CSS 애니메이션) */}
          <div className="animate-marquee flex gap-6 md:gap-8 w-max">
            
            {/* 1차 세트 8개 */}
            {placeholderPartners.map((partner) => (
              <div
                key={partner.id}
                className="w-40 md:w-52 h-20 md:h-24 bg-brand-surface rounded-sm border border-brand-border flex flex-col items-center justify-center text-center p-4 transition-all duration-300 hover:border-brand-primary/20 hover:bg-brand-surface-blue shrink-0 group relative overflow-hidden"
              >
                {/* 상단 얇은 블루 바 포인트 */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-transparent group-hover:bg-brand-primary transition-colors duration-300" />
                
                <span className="text-[10px] md:text-xs font-black tracking-widest text-brand-text-sub/40 group-hover:text-brand-primary/50 font-mono mb-1">
                  SINKI PARTNER {partner.slotNum}
                </span>
                <span className="text-[8px] md:text-[9px] font-bold text-brand-text-sub/60 group-hover:text-brand-primary-dark tracking-wide">
                  {partner.sub}
                </span>
                
                {/* 추후 실물 로고 업로드 후 손쉬운 교체를 유도하기 위한 주석 */}
                <span className="text-[7px] font-mono text-brand-text-sub/20 absolute bottom-1 block">
                  {/* [로고 이미지 교체 위치] <img src="/images/partners/logo-01.png" alt="파트너 로고" /> */}
                  로고 이미지 교체용 슬롯
                </span>
              </div>
            ))}

            {/* 2차 복제 세트 8개 (무한 루프 끊김 방지용 동일 복제품) */}
            {placeholderPartners.map((partner) => (
              <div
                key={`${partner.id}-dup`}
                className="w-40 md:w-52 h-20 md:h-24 bg-brand-surface rounded-sm border border-brand-border flex flex-col items-center justify-center text-center p-4 transition-all duration-300 hover:border-brand-primary/20 hover:bg-brand-surface-blue shrink-0 group relative overflow-hidden"
              >
                <div className="absolute top-0 inset-x-0 h-[2px] bg-transparent group-hover:bg-brand-primary transition-colors duration-300" />
                
                <span className="text-[10px] md:text-xs font-black tracking-widest text-brand-text-sub/40 group-hover:text-brand-primary/50 font-mono mb-1">
                  SINKI PARTNER {partner.slotNum}
                </span>
                <span className="text-[8px] md:text-[9px] font-bold text-brand-text-sub/60 group-hover:text-brand-primary-dark tracking-wide">
                  {partner.sub}
                </span>
                
                <span className="text-[7px] font-mono text-brand-text-sub/20 absolute bottom-1 block">
                  로고 이미지 교체용 슬롯
                </span>
              </div>
            ))}

          </div>
        </div>

        {/* 로고 마운트 가이드라인 및 설명 */}
        <p className="text-center text-[10.5px] sm:text-xs text-brand-text-sub/60 mt-10 leading-relaxed max-w-lg mx-auto">
          ※ 상기 파트너보드는 이미지 로고 교체 위치가 포함된 템플릿입니다. 협업사 로고 파일을 <code className="bg-brand-surface border border-brand-border px-1.5 py-0.5 rounded-sm text-[9.5px] font-mono">/images/partners/</code> 폴더에 업로드 후 간단히 대체할 수 있습니다.
        </p>

      </div>
    </section>
  );
}
