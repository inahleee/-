import { PortfolioItem, CategoryItem, ServiceItem, ProcessItem, CompanyStats } from '../types';

/**
 * 신기유통 SINKI - 공식 홈페이지 콘텐츠 데이터 파일
 * 
 * [주의] 
 * 1. 이 파일의 문구와 이미지 경로를 변경하는 것만으로 홈페이지 전체 콘텐츠를 손쉽게 수정할 수 있습니다.
 * 2. 영문 브랜드명 표기는 반드시 'SINKI'로 통일하여 사용해야 합니다.
 * 3. 각 제품 이미지 경로는 추후 실제 이미지 파일 업로드 시 파일명과 경로를 맞춰 교체해 주세요.
 */

// 1. 히어로 섹션 슬라이드 데이터
export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imagePath: string; // 이미지 미제공 시 placeholder 렌더링에 사용됨 (/images/hero/hero-01.jpg 등)
  alt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-01',
    title: '캐릭터 인형 키링 및 지역 한정 굿즈',
    subtitle: '아이디어가 오래 기억되는 굿즈가 되도록',
    description: '캐릭터와 지역의 이야기를 제품과 브랜드 경험으로 완성합니다. 기획부터 디자인, 샘플 제작, 본생산 및 납품까지 신기유통이 함께합니다.',
    imagePath: '/images/hero/hero-01.jpg',
    alt: 'SINKI 캐릭터 인형 키링 및 지역 한정 굿즈 대표 이미지'
  },
  {
    id: 'slide-02',
    title: '패키지, 쿠키 틴케이스 및 제품 패키지 디자인',
    subtitle: '제품의 가치를 높이는 고품격 브랜드 솔루션',
    description: '제품의 기획 의도와 디자인 아이덴티티를 완벽히 담아내는 프리미밍 패키지 솔루션으로 소장하고 싶은 가치를 제공합니다.',
    imagePath: '/images/hero/hero-02.jpg',
    alt: 'SINKI 패키지 및 틴케이스 대표 이미지'
  },
  {
    id: 'slide-03',
    title: '주얼리, 의류 및 라이프스타일 굿즈',
    subtitle: '일상 속에 부드럽게 녹아드는 일상형 굿즈',
    description: '캐릭터의 형태와 디테일을 세련된 감성으로 풀어낸 일상의 동반자, 가치 있는 라이프스타일 패션/주얼리 굿즈를 제안합니다.',
    imagePath: '/images/hero/hero-03.jpg',
    alt: 'SINKI 주얼리 및 라이프스타일 굿즈 대표 이미지'
  }
];

// 2. 주요 사업 분야 (WHAT WE MAKE) 카테고리 데이터
export const BUSINESS_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-01',
    name: '봉제 인형 & 키링',
    engName: 'Plush Doll & Keyring',
    image: '/images/categories/category-01.jpg'
  },
  {
    id: 'cat-02',
    name: '아크릴 & 메탈 굿즈',
    engName: 'Acrylic & Metal Goods',
    image: '/images/categories/category-02.jpg'
  },
  {
    id: 'cat-03',
    name: '패키지 & 식품 패키지',
    engName: 'Package Design',
    image: '/images/categories/category-03.jpg'
  },
  {
    id: 'cat-04',
    name: '주얼리 & 패션 소품',
    engName: 'Jewelry & Accessories',
    image: '/images/categories/category-04.jpg'
  },
  {
    id: 'cat-05',
    name: '의류 & 패브릭',
    engName: 'Apparel & Fabric',
    image: '/images/categories/category-05.jpg'
  },
  {
    id: 'cat-06',
    name: '매장 & 공간 연출',
    engName: 'Store & Display',
    image: '/images/categories/category-06.jpg'
  }
];

// 3. 대표 포트폴리오 (SELECTED PROJECTS) 데이터
export const PORTFOLIO_DATA: PortfolioItem[] = [
  {
    id: 'port-01',
    slug: 'busan-train-edition',
    title: '부산 트레인 에디션',
    category: 'LOCAL EDITION',
    subtitle: '부산 해운대의 여행 경험을 캐릭터 굿즈로 표현한 지역 한정 프로젝트',
    description: '해운대 블루라인파크 및 바다의 낭만을 형상화한 귀여운 캐릭터 열차 키링과 엽서, 에코백 세트입니다. 부산을 찾는 여행객들의 소장 욕구를 극대화하기 위해 해변의 화사한 색감을 제품 디자인 전반에 적용하였습니다.',
    bgImage: '/images/portfolio/busan-train.jpg',
    projectBackground: '부산 해운대를 방문하는 수많은 국내외 관광객들에게 단순한 기념품을 넘어, 해운대에서의 로맨틱하고 즐거운 경험을 일상으로 가져갈 수 있는 프리미엄 굿즈 컬렉션의 기획이 필요했습니다.',
    planningDirection: '해변 열차의 클래식하고 귀여운 외형적 특징을 일러스트화하여 봉제 인형 및 메탈 키링으로 전환하고, 바다의 청량감을 상징하는 파스텔톤 블루와 옐로우를 키 컬러로 지정해 감성적이면서도 트렌디한 포장을 완성했습니다.',
    mainProducts: [
      '해변열차 모양 봉제 키링',
      '여행 기록용 일러스트 에코백',
      '관광지 랜드마크 아크릴 마그넷 세트',
      '스페셜 에디션 일러스트 엽서'
    ],
    designPoints: [
      '열차 창문과 바퀴의 입체감 있는 자수 마감 처리',
      '바닷바람과 햇살에 노출되어도 이염이 적은 친환경 오가닉 코튼 캔버스 소재 사용',
      '휴대성이 강조된 미니멀한 패키지 박스 크기 설계'
    ],
    detailImages: [
      '/images/portfolio/busan-train-detail-01.jpg',
      '/images/portfolio/busan-train-detail-02.jpg',
      '/images/portfolio/busan-train-detail-03.jpg'
    ]
  },
  {
    id: 'port-02',
    slug: 'busan-jagalchi-edition',
    title: '부산 자갈치 에디션',
    category: 'CHARACTER GOODS',
    subtitle: '부산 자갈치 시장의 지역성을 인형과 패키지에 담은 프로젝트',
    description: '부산의 명물 자갈치 시장의 활기찬 에너지를 해학적이고 사랑스러운 바다 생물 캐릭터 인형과 위트 있는 생선 상자 패키지로 재현하여 엄청난 바이럴 효과를 거둔 프로젝트입니다.',
    bgImage: '/images/portfolio/busan-jagalchi.jpg',
    projectBackground: '자갈치 시장이라는 전통적인 관광 자원이 젊은 세대에게 더 친근하고 유쾌하게 다가갈 수 있도록 캐릭터 IP 디자인과 브랜딩 패키지를 결합한 독창적인 굿즈 기획이 시작되었습니다.',
    planningDirection: '시장 상인들의 정겨움과 수산물의 생동감을 모티브로 하여, 고등어와 꽃게를 의인화한 인형을 제작했습니다. 실제 수산물 시장에서 쓰는 스티로폼 상자와 생선 종이 포장 기법을 패키지 디자인에 패러디 적용하여 재미 요소를 극대화했습니다.',
    mainProducts: [
      '싱싱 고등어 봉제 볼펜',
      '꽃게 대장 자수 양말',
      '미니어처 생선 상자 박스 패키지',
      '자갈치 마켓 일러스트 마스킹 테이프'
    ],
    designPoints: [
      '봉제 인형 내부에 고품질 무독성 방울을 내장해 흔들 때마다 경쾌한 소리 유도',
      '스티로폼 박스 질감을 완벽하게 모사한 친환경 펄프 패키지 성형 제작',
      '전통 시장의 레트로 글씨체를 모던한 타이포그래피로 세련되게 재배치'
    ],
    detailImages: [
      '/images/portfolio/busan-jagalchi-detail-01.jpg',
      '/images/portfolio/busan-jagalchi-detail-02.jpg'
    ]
  },
  {
    id: 'port-03',
    slug: 'geoje-edition',
    title: '거제 에디션',
    category: 'LOCAL EDITION',
    subtitle: '몽돌, 바람의 언덕, 수국 등 거제의 이미지를 활용한 지역 굿즈',
    description: '거제도 학동 흑진주 몽돌해변의 몽돌과 바람의 언덕의 풍차, 그리고 여름을 수놓는 탐스러운 수국의 정취를 은은하고 세련된 라이프스타일 디자인 리빙 소품으로 녹여낸 고감도 컬렉션입니다.',
    bgImage: '/images/portfolio/geoje.jpg',
    projectBackground: '거제도의 아름다운 자연경관을 정적으로 표현하는 대신, 현대적인 1인 가구의 홈데코나 데일리 패션 포인트로 어울릴 수 있는 모던 인테리어 굿즈로 재정의하는 것을 목표로 삼았습니다.',
    planningDirection: '몽돌의 둥글둥글하고 매끄러운 형태를 오가닉 도자기 오브제와 스톤 캔들로 제작하고, 수국의 맑은 블루-퍼플 그라데이션을 패브릭 인테리어 포스터 및 쉬폰 스카프에 디지털 날염으로 투명하게 구현했습니다.',
    mainProducts: [
      '거제 몽돌 천연 아로마 왁스 타블렛',
      '바람의 언덕 아날로그 탁상풍차 금속 미니어처',
      '거제 수국 가든 쉬폰 포스터',
      '바다색 가죽 카드지갑 컬렉션'
    ],
    designPoints: [
      '몽돌 특유의 부드럽고 매트한 표면 질감을 특수 샌드 코팅 마감 기술로 재현',
      '수국 일러스트 패키지에 재생지를 사용하여 거제의 자연보호 가치 반영',
      '정교한 금속 풍차 회전 날개 구동 설계로 소장 가치 극대화'
    ],
    detailImages: [
      '/images/portfolio/geoje-detail-01.jpg',
      '/images/portfolio/geoje-detail-02.jpg'
    ]
  },
  {
    id: 'port-04',
    slug: 'gyeongju-edition',
    title: '경주 에디션',
    category: 'LOCAL EDITION',
    subtitle: '경주의 문화와 지역 디저트를 활용한 캐릭터 굿즈 및 패키지',
    description: '천년고도 경주의 전통 문양과 유물들을 위트 있는 모던 캐릭터 ‘경주 삼총사’로 현대화하고, 경주의 전통 베이커리 패키지와 세련된 스테이셔너리 굿즈를 완벽하게 통합 설계한 우수 프로젝트입니다.',
    bgImage: '/images/portfolio/gyeongju.jpg',
    projectBackground: '경주가 가진 장중한 역사적 이미지를 허물고 밀레니얼 및 Z세대 여행자들에게 선물하고 싶고, 맛보고 싶은 감성적인 디저트 겸 굿즈 브랜드로 도약하기 위한 디자인 리브랜딩이 기획되었습니다.',
    planningDirection: '첨성대, 다보탑, 기와 문양을 귀엽게 시각화한 그래픽 패턴을 추출하여 쿠키 보관 틴케이스와 기와 지붕 모양 책갈피를 디자인했습니다. 제품 패키지는 경주 고유의 차분한 한국적 오커(황토색)와 모던 샌드 그레이를 조화시켜 완성했습니다.',
    mainProducts: [
      '첨성대 캐릭터 미니 무드등',
      '기와 문양 은도금 황동 북마크',
      '경주 한옥 틴케이스 쿠키 기프트 세트',
      '경주 헤리티지 친환경 린넨 마스킹 북'
    ],
    designPoints: [
      '무드등에 터치식 디밍 센서를 탑재하여 사용 편의성 증대',
      '틴케이스 엠보싱 정밀 금형 프레스 공정으로 입체적인 기와 지붕 텍스처 연출',
      '유아용 완구 기준의 무독성 마감 도료 적용'
    ],
    detailImages: [
      '/images/portfolio/gyeongju-detail-01.jpg'
    ]
  },
  {
    id: 'port-05',
    slug: 'character-jewelry-collection',
    title: '캐릭터 주얼리 컬렉션',
    category: 'JEWELRY',
    subtitle: '캐릭터의 형태와 탄생석을 활용한 주얼리 제품 개발',
    description: '캐릭터 IP의 고유한 실루엣을 미니멀한 실버/황동 주얼리 라인으로 재해석하고, 사용자의 탄생석 큐빅을 세팅해 데일리 아이템으로 부담 없이 착용 가능한 프리미엄 주얼리 시리즈입니다.',
    bgImage: '/images/portfolio/jewelry.jpg',
    projectBackground: '유명 캐릭터의 팬덤층 중 소장 가치가 높은 프리미엄 패션 소품을 원하는 성인 여성을 타깃으로 하여, 정교한 금속 주얼리와 감각적인 보석함 패키지 통합 개발을 목표로 했습니다.',
    planningDirection: '캐릭터 얼굴을 노골적으로 드러내기보다, 캐릭터의 귀 모양이나 상징적 오브제(리본, 하트 등)를 모티브로 파인 주얼리 수준의 미니멀 실루엣을 펜던트로 형상화하고, 벨벳 질감의 보석함 케이스로 고급스러움을 극대화했습니다.',
    mainProducts: [
      '925 실버 캐릭터 실루엣 목걸이',
      '탄생석 세팅 황동 실버 링',
      '미니어처 캐릭터 침걸이 귀걸이 에디션',
      '로즈골드 도금 헤어 핀 세트'
    ],
    designPoints: [
      '알레르기 방지를 위한 최고급 무니켈 및 무납 도금 공정 준수',
      '레이저 정밀 조각기를 활용한 은도금 표면의 극미세 각인 구현',
      '주얼리 전용 고급 하드 박스 및 스웨이드 안감 보관 파우치 패키징'
    ],
    detailImages: [
      '/images/portfolio/jewelry-detail-01.jpg'
    ]
  },
  {
    id: 'port-06',
    slug: 'cookie-tin-case-package',
    title: '쿠키 & 틴케이스 패키지',
    category: 'PACKAGE',
    subtitle: '제품, 개별 포장지와 틴케이스가 하나의 콘셉트로 연결된 패키지 프로젝트',
    description: 'F&B 브랜드와 협업하여 시각적 즐거움과 완벽한 밀봉 품질을 모두 만족시킨 고밀도 패키지 디자인입니다. 틴케이스 외부에는 감성적인 수채화 일러스트를 인쇄하고 쿠키 트레이와 개별 봉투까지 정교하게 조율했습니다.',
    bgImage: '/images/portfolio/package.jpg',
    projectBackground: '쿠키를 다 먹은 후에도 버리지 않고 인테리어 소품이나 정리함으로 평생 소장하고 싶어지는 명품 디저트 패키지 브랜딩을 추구했습니다.',
    planningDirection: '클래식한 라운드 모서리를 지진 직사각형 틴케이스를 설계하고, 파스텔 톤 일러스트 위에 부분 에폭시 효과를 주어 만지는 재미를 더했습니다. 내부에는 충격으로 인한 쿠키 파손을 최소화하는 고밀도 맞춤 트레이를 설계했습니다.',
    mainProducts: [
      '엠보싱 정밀 일러스트 틴케이스',
      '고밀도 쿠키 보호 크라프트 트레이',
      '제품 소개 일러스트 아코디언 북클릿',
      '친환경 종이 개별 실링 포장지'
    ],
    designPoints: [
      '틴케이스 뚜껑 내부에 이중 패킹을 적용해 밀폐력과 향 보존성 최상 등급 획득',
      '식품위생법 안전 기준 검사를 완벽히 통과한 인체 무해 식품 전용 내부 코팅',
      '개별 포장지의 부드러운 이지 컷(Easy-cut) 톱니 설계로 개봉성 대폭 업그레이드'
    ],
    detailImages: [
      '/images/portfolio/package-detail-01.jpg'
    ]
  },
  {
    id: 'port-07',
    slug: 'character-cafe-goods-store',
    title: '캐릭터 카페 및 굿즈 스토어',
    category: 'SPACE',
    subtitle: '굿즈 진열과 브랜드 경험이 자연스럽게 연결되는 공간 연출',
    description: '팝업스토어나 플래그십 매장을 방문한 팬들이 단순히 물건을 사는 행위를 넘어, 브랜드 시나리오를 온몸으로 느끼고 이를 포토존에서 자발적으로 인증하게 유도하는 통합 VMD 공간 디자인 솔루션입니다.',
    bgImage: '/images/portfolio/store.jpg',
    projectBackground: '새로운 캐릭터 IP의 시장 론칭에 맞춰 브랜딩의 심장이 될 팝업 매장 공간 내에서 시각적 연출과 판매대 동선, 그리고 시그니처 굿즈 디스플레이가 하나로 결합되는 토탈 솔루션이 시급했습니다.',
    planningDirection: '캐릭터의 거실을 테마로 한 아늑한 톤앤매너를 구축하여 공간의 벽지, 바닥재, 조명 등을 맞춤 설계하고, 제품 전시 카트와 포토월을 캐릭터 비율에 맞추어 유머러스하게 공간을 채웠습니다.',
    mainProducts: [
      '팝업 스토어 메인 카운터 및 우드 진열 매대',
      '실물 대형 아크릴 등신대 포토존 세트',
      'LED 캐릭터 네온 사인 무드 디렉션 보드',
      '방문객 소통형 방명록 트리 우드 포스트'
    ],
    designPoints: [
      '좁은 평수에서도 병목 현상을 방지할 수 있는 효율적인 단방향 관람 유도 동선(UX)',
      '다양한 규격의 봉제 인형 및 펜시류를 유연하게 가변 진열할 수 있는 슬롯형 매대 시스템',
      '고품질 조도 유지와 눈부심 방지를 유도하는 간접 바 조명 매립 공정'
    ],
    detailImages: [
      '/images/portfolio/store-detail-01.jpg'
    ]
  }
];

// 4. 서비스 상세 소개 (ALL-IN-ONE GOODS SOLUTION)
export const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: 'service-01',
    engTitle: 'GOODS PLANNING',
    title: '굿즈 기획',
    description: '브랜드와 캐릭터가 지닌 미적/인문적 강점과 타깃 구매층의 성향 및 한정판 스토어의 지리적 맥락을 빅데이터로 분석하여, 가장 폭발적인 반응을 이끌어낼 아이템군과 최적의 한정판 판매 콘셉트를 정교하게 맞춤형 제안합니다.'
  },
  {
    id: 'service-02',
    engTitle: 'PRODUCT DESIGN',
    title: '제품 디자인',
    description: '단순한 심미적 디자인을 넘어 대량 생산 라인에서의 사출성과 자수 기기 가동 각도, 소재별 한계를 완벽히 검토한 정밀 설계 도면 및 공정용 전문 작업지시서를 작성하여 디자인의 본래 완성도가 왜곡 없이 구현되도록 합니다.'
  },
  {
    id: 'service-03',
    engTitle: 'PACKAGE DESIGN',
    title: '패키지 디자인',
    description: '제품의 가치와 브랜드의 품격을 극대화하는 맞춤 지형(칼선) 및 포장 레이아웃을 제공합니다. 운송 중 파손을 원천 차단하는 정교한 완충 트레이 내부 설계와 친환경 가공 처리를 기본으로 제공하여 안전하고 지속 가능한 패키지를 완성합니다.'
  },
  {
    id: 'service-04',
    engTitle: 'SAMPLE DEVELOPMENT',
    title: '샘플 개발',
    description: '본생산 돌입 전, 당사 디자이너들이 제작처의 샘플실을 직접 방문하거나 세밀한 1차 샘플을 제작하여 실물의 비례, 형태감, 색상의 편차, 소재 질감 및 촉감을 마이크론 단위로 보완하며 완성도 한계치까지 조정 및 교정합니다.'
  },
  {
    id: 'service-05',
    engTitle: 'PRODUCTION & QC',
    title: '생산 및 품질 검수',
    description: '다년간 축적된 최정예 협력 공장 네트워크 및 분야별 전문 장인팀과의 직접 라인을 통해 생산을 전담 진행합니다. 철저한 원부자재 유해물질 사전 검사와 꼼꼼한 마감/자수/봉제 상태의 전수 품질 검사(QC)로 불량률을 극도로 통제합니다.'
  },
  {
    id: 'service-06',
    engTitle: 'DELIVERY',
    title: '납품 및 유통',
    description: '제작 완료된 제품은 전용 수출용 5겹 골판지 박스 포장 및 특수 습기 제거제 등을 적용해 엄격히 보관 및 이송되며, 클라이언트가 지정한 멀티 거점 물류 창고나 오프라인 매장 스케줄에 차질 없이 신속·안전하게 최종 직배송 납품됩니다.'
  }
];

// 5. 제작 프로세스 단계 (OUR PROCESS)
export const PROCESS_ITEMS: ProcessItem[] = [
  {
    id: 'proc-01',
    step: '01',
    title: '문의 및 상담',
    description: '클라이언트의 프로젝트 개발 목적과 기획 중인 제품 아이디어, 희망 수량, 가용한 전체 예산 규모 및 유통 납기 일정을 종합 검토하여 현실적인 타당성 상담을 최초 개시합니다.'
  },
  {
    id: 'proc-02',
    step: '02',
    title: '기획 및 디자인',
    description: '설정된 타겟과 예산에 어울리는 최적의 굿즈 카테고리를 도출한 후, 구체적인 2D 제품 그래픽 일러스트 시안과 정밀 포장 칼선, 인쇄 컬러 스펙(PANTONE)을 확정 짓습니다.'
  },
  {
    id: 'proc-03',
    step: '03',
    title: '샘플 제작',
    description: '최종 결정된 공정 도면 사양대로 정교한 실물 샘플 1개를 선제작하여 형태감, 봉제 마감 상태, 부자재 궁합을 완벽히 모니터링하고 미세 조정을 통한 본 공정의 품질 기준을 마련합니다.'
  },
  {
    id: 'proc-04',
    step: '04',
    title: '본생산 및 검수',
    description: '품질 교정이 완료된 실물 샘플을 엄격한 마스터 기준으로 삼아 자동화/수작업 통합 생산 공장을 정밀 가동하고, 생산 중간과 말기에 단계별 밀착 다각 검수(QC)를 수행하여 결점을 원천 차단합니다.'
  },
  {
    id: 'proc-05',
    step: '05',
    title: '포장 및 납품',
    description: '완성된 일품을 최종 벌크 개별 비닐백 및 전용 아웃박스 카톤 포장으로 2중 보호하고 유통 파손을 방지하여, 합의된 최종 지정 납기일과 국내외 수령지에 완벽히 도어투도어(Door-to-door) 납품을 완료합니다.'
  }
];

// 6. 회사 개요 통계 데이터
export const STATS_DATA: CompanyStats = {
  projectsCount: '90+', // 실제 회사 데이터로 교체 필요 (주석 처리 또는 플레이스홀더 성격 유지)
  productsCount: '450+', // 실제 회사 데이터로 교체 필요
  partnersCount: '120+', // 실제 회사 데이터로 교체 필요
  localProjectsCount: '45+' // 실제 회사 데이터로 교체 필요
};

// 7. 푸터 회사 법인 공식 정보 및 연락처
export const COMPANY_INFO = {
  name: '신기유통 (SINKI)',
  ceo: '홍길동 (정보 입력 필요)',
  businessNumber: '000-00-00000 (정보 입력 필요)',
  address: '서울특별시 마포구 어딘가로 123 (정보 입력 필요)',
  phone: '02-000-0000 (정보 입력 필요)',
  email: 'contact@sinki-goods.com (정보 입력 필요)',
  about: '신기유통 SINKI는 아이디어가 사람들에게 평생 기억되는 아름답고 가치 있는 굿즈로 영글어가도록 기획부터 생산, 유통까지 전방위로 케어하는 고감도 B2B 굿즈 생산 전문 파트너입니다.',
  aboutTitle: '“아이디어가 오래 기억되는 굿즈가 되도록”',
  aboutDescription: '신기유통은 캐릭터와 지역의 이야기를 이해하고,\n제품 기획부터 디자인, 제작과 납품까지 함께합니다.',
  aboutImage: ''
};
