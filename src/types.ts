export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  category: 'CHARACTER GOODS' | 'LOCAL EDITION' | 'PACKAGE' | 'JEWELRY' | 'SPACE';
  subtitle: string;
  description: string;
  bgImage: string; // 이미지 경로 e.g., /images/portfolio/...
  projectBackground: string; // 프로젝트 배경 및 개요
  planningDirection: string; // 기획 방향
  mainProducts: string[]; // 주요 제품 목록
  designPoints: string[]; // 디자인 및 제작 포인트 목록
  detailImages: string[]; // 상세 이미지 경로들
}

export interface CategoryItem {
  id: string;
  name: string;
  engName: string;
  image: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  engTitle: string;
  description: string;
}

export interface ProcessItem {
  id: string;
  step: string;
  title: string;
  description: string;
}

export interface CompanyStats {
  projectsCount: string;
  productsCount: string;
  partnersCount: string;
  localProjectsCount: string;
}
