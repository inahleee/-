import React, { createContext, useContext, useState, useEffect } from 'react';
import { PortfolioItem, CategoryItem } from '../types';
import { 
  PORTFOLIO_DATA, 
  BUSINESS_CATEGORIES, 
  HERO_SLIDES, 
  COMPANY_INFO, 
  HeroSlide 
} from '../data/siteContent';
import customData from '../data/customData.json';
import { 
  fetchHomepageData, 
  saveHomepageData, 
  fetchCompanyInfo, 
  saveCompanyInfo, 
  fetchCategories, 
  saveCategory, 
  deleteCategoryDoc, 
  fetchPortfolio, 
  savePortfolioItem, 
  deletePortfolioItemDoc 
} from '../services/siteContentService';
import { uploadImage } from '../services/imageStorage';

interface DataContextType {
  portfolioItems: PortfolioItem[];
  categoryItems: CategoryItem[];
  heroSlides: HeroSlide[];
  companyInfo: typeof COMPANY_INFO;
  isAdminMode: boolean;
  isLoading: boolean;
  setIsAdminMode: (admin: boolean) => void;
  updatePortfolio: (item: PortfolioItem) => void;
  addPortfolio: (item: PortfolioItem) => void;
  deletePortfolio: (id: string) => void;
  updateCategory: (item: CategoryItem) => void;
  addCategory: (item: CategoryItem) => void;
  deleteCategory: (id: string) => void;
  updateHeroSlide: (slide: HeroSlide) => void;
  updateAllHeroSlides: (slides: HeroSlide[]) => Promise<void>;
  updateCompanyInfo: (info: typeof COMPANY_INFO) => void;
  resetToDefault: () => void;
  migrateDataToFirebase: () => Promise<{ success: boolean; message: string; logs: string[] }>;
  refetchData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [companyInfo, setCompanyInfo] = useState<typeof COMPANY_INFO>(COMPANY_INFO);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  const refetchData = async () => {
    setRefetchTrigger(prev => prev + 1);
  };

  // Sync state helper to backend (both local storage and local file fallback)
  const syncToLocalAndFile = async (data: {
    portfolioItems: PortfolioItem[];
    categoryItems: CategoryItem[];
    heroSlides: HeroSlide[];
    companyInfo: typeof COMPANY_INFO;
  }) => {
    try {
      localStorage.setItem('sinki_portfolio', JSON.stringify(data.portfolioItems));
      localStorage.setItem('sinki_categories', JSON.stringify(data.categoryItems));
      localStorage.setItem('sinki_slides', JSON.stringify(data.heroSlides));
      localStorage.setItem('sinki_company_info', JSON.stringify(data.companyInfo));

      // Also call backend local server fallback in container to keep customData.json updated
      await fetch('/api/site-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (err) {
      console.warn('Failed to sync changes to server-side local JSON file fallback:', err);
    }
  };

  // Load from Firebase on mount, with clean local fallback structures
  useEffect(() => {
    const loadAllSiteData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch from Firestore concurrently
        const [dbSlides, dbCompany, dbCategories, dbPortfolio] = await Promise.all([
          fetchHomepageData(),
          fetchCompanyInfo(),
          fetchCategories(),
          fetchPortfolio()
        ]);

        // 2. Initialize with Database data or Fallbacks (Prioritize LocalStorage if DB empty to avoid wiping user additions)
        let finalSlides = dbSlides;
        if (!finalSlides || finalSlides.length === 0) {
          const storedSlides = localStorage.getItem('sinki_slides');
          if (storedSlides) {
            try {
              finalSlides = JSON.parse(storedSlides);
            } catch (e) {
              finalSlides = (customData as any)?.heroSlides || HERO_SLIDES;
            }
          } else {
            finalSlides = (customData as any)?.heroSlides || HERO_SLIDES;
          }
          // Seed back to database if empty
          try {
            await saveHomepageData(finalSlides);
          } catch (seedErr) {
            console.warn('Seeding homepage data failed (expected if unauthenticated):', seedErr);
          }
        }
        setHeroSlides(finalSlides);

        let finalCompany = dbCompany;
        if (!finalCompany) {
          const storedCompany = localStorage.getItem('sinki_company_info');
          if (storedCompany) {
            try {
              finalCompany = JSON.parse(storedCompany);
            } catch (e) {
              finalCompany = (customData as any)?.companyInfo || COMPANY_INFO;
            }
          } else {
            finalCompany = (customData as any)?.companyInfo || COMPANY_INFO;
          }
          // Seed back to database if empty
          try {
            await saveCompanyInfo(finalCompany);
          } catch (seedErr) {
            console.warn('Seeding company info failed (expected if unauthenticated):', seedErr);
          }
        } else {
          // Merge to preserve base static configs
          finalCompany = { ...COMPANY_INFO, ...finalCompany };
        }
        setCompanyInfo(finalCompany);

        let finalCategories = dbCategories;
        if (!finalCategories || finalCategories.length === 0) {
          const storedCategories = localStorage.getItem('sinki_categories');
          if (storedCategories) {
            try {
              finalCategories = JSON.parse(storedCategories);
            } catch (e) {
              finalCategories = (customData as any)?.categoryItems || BUSINESS_CATEGORIES;
            }
          } else {
            finalCategories = (customData as any)?.categoryItems || BUSINESS_CATEGORIES;
          }
          // Seed back to database if empty
          try {
            for (const cat of finalCategories) {
              await saveCategory(cat);
            }
          } catch (seedErr) {
            console.warn('Seeding categories failed (expected if unauthenticated):', seedErr);
          }
        }
        setCategoryItems(finalCategories);

        let finalPortfolio = dbPortfolio;
        if (!finalPortfolio || finalPortfolio.length === 0) {
          const storedPortfolio = localStorage.getItem('sinki_portfolio');
          if (storedPortfolio) {
            try {
              finalPortfolio = JSON.parse(storedPortfolio);
            } catch (e) {
              finalPortfolio = (customData as any)?.portfolioItems || PORTFOLIO_DATA;
            }
          } else {
            finalPortfolio = (customData as any)?.portfolioItems || PORTFOLIO_DATA;
          }
          // Seed back to database if empty
          try {
            for (const port of finalPortfolio) {
              await savePortfolioItem(port);
            }
          } catch (seedErr) {
            console.warn('Seeding portfolio items failed (expected if unauthenticated):', seedErr);
          }
        }
        setPortfolioItems(finalPortfolio);

        // Synchronize state down to local storage and customData.json fallback
        await syncToLocalAndFile({
          portfolioItems: finalPortfolio,
          categoryItems: finalCategories,
          heroSlides: finalSlides,
          companyInfo: finalCompany
        });

      } catch (err) {
        console.error('Firebase failed to load, falling back to local storage and static assets.', err);
        // Robust Fallback Chain: LocalStorage -> customData.json -> hardcoded source
        const storedPortfolio = localStorage.getItem('sinki_portfolio');
        const storedCategories = localStorage.getItem('sinki_categories');
        const storedSlides = localStorage.getItem('sinki_slides');
        const storedCompanyInfo = localStorage.getItem('sinki_company_info');

        setPortfolioItems(storedPortfolio ? JSON.parse(storedPortfolio) : ((customData as any)?.portfolioItems || PORTFOLIO_DATA));
        setCategoryItems(storedCategories ? JSON.parse(storedCategories) : ((customData as any)?.categoryItems || BUSINESS_CATEGORIES));
        setHeroSlides(storedSlides ? JSON.parse(storedSlides) : ((customData as any)?.heroSlides || HERO_SLIDES));
        setCompanyInfo(storedCompanyInfo ? JSON.parse(storedCompanyInfo) : ((customData as any)?.companyInfo || COMPANY_INFO));
      } finally {
        setIsLoading(false);
      }

      // Restore admin session
      const storedAdmin = localStorage.getItem('sinki_admin_mode');
      if (storedAdmin) {
        setIsAdminMode(JSON.parse(storedAdmin));
      }
    };

    loadAllSiteData();
  }, [refetchTrigger]);

  const handleSetIsAdminMode = (admin: boolean) => {
    setIsAdminMode(admin);
    localStorage.setItem('sinki_admin_mode', JSON.stringify(admin));
  };

  // Portfolio Actions with Database Sync
  const updatePortfolio = async (item: PortfolioItem) => {
    const updated = portfolioItems.map(p => p.id === item.id ? item : p);
    setPortfolioItems(updated);
    try {
      await savePortfolioItem(item);
    } catch (err) {
      console.error('Failed to update portfolio in Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems: updated, categoryItems, heroSlides, companyInfo });
  };

  const addPortfolio = async (item: PortfolioItem) => {
    const updated = [...portfolioItems, item];
    setPortfolioItems(updated);
    try {
      await savePortfolioItem(item);
    } catch (err) {
      console.error('Failed to add portfolio to Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems: updated, categoryItems, heroSlides, companyInfo });
  };

  const deletePortfolio = async (id: string) => {
    const updated = portfolioItems.filter(p => p.id !== id);
    setPortfolioItems(updated);
    try {
      await deletePortfolioItemDoc(id);
    } catch (err) {
      console.error('Failed to delete portfolio from Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems: updated, categoryItems, heroSlides, companyInfo });
  };

  // Category Actions with Database Sync
  const updateCategory = async (item: CategoryItem) => {
    const updated = categoryItems.map(c => c.id === item.id ? item : c);
    setCategoryItems(updated);
    try {
      await saveCategory(item);
    } catch (err) {
      console.error('Failed to update category in Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems: updated, heroSlides, companyInfo });
  };

  const addCategory = async (item: CategoryItem) => {
    const updated = [...categoryItems, item];
    setCategoryItems(updated);
    try {
      await saveCategory(item);
    } catch (err) {
      console.error('Failed to add category to Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems: updated, heroSlides, companyInfo });
  };

  const deleteCategory = async (id: string) => {
    const updated = categoryItems.filter(c => c.id !== id);
    setCategoryItems(updated);
    try {
      await deleteCategoryDoc(id);
    } catch (err) {
      console.error('Failed to delete category from Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems: updated, heroSlides, companyInfo });
  };

  // Slides Action with Database Sync
  const updateHeroSlide = async (slide: HeroSlide) => {
    const updated = heroSlides.map(s => s.id === slide.id ? slide : s);
    setHeroSlides(updated);
    try {
      await saveHomepageData(updated);
    } catch (err) {
      console.error('Failed to update hero slide in Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems, heroSlides: updated, companyInfo });
  };

  const updateAllHeroSlides = async (slides: HeroSlide[]) => {
    setHeroSlides(slides);
    try {
      await saveHomepageData(slides);
    } catch (err) {
      console.error('Failed to update all hero slides in Firestore:', err);
      throw err;
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems, heroSlides: slides, companyInfo });
  };

  // Company Info Action with Database Sync
  const updateCompanyInfo = async (info: typeof COMPANY_INFO) => {
    setCompanyInfo(info);
    try {
      await saveCompanyInfo(info);
    } catch (err) {
      console.error('Failed to update company info in Firestore:', err);
    }
    await syncToLocalAndFile({ portfolioItems, categoryItems, heroSlides, companyInfo: info });
  };

  // Reset to static baseline
  const resetToDefault = async () => {
    setIsLoading(true);
    try {
      localStorage.removeItem('sinki_portfolio');
      localStorage.removeItem('sinki_categories');
      localStorage.removeItem('sinki_slides');
      localStorage.removeItem('sinki_company_info');

      setPortfolioItems(PORTFOLIO_DATA);
      setCategoryItems(BUSINESS_CATEGORIES);
      setHeroSlides(HERO_SLIDES);
      setCompanyInfo(COMPANY_INFO);

      // Save defaults to Firestore
      await saveHomepageData(HERO_SLIDES);
      await saveCompanyInfo(COMPANY_INFO);
      
      // Reset categories
      for (const cat of BUSINESS_CATEGORIES) {
        await saveCategory(cat);
      }
      // Reset portfolio
      for (const port of PORTFOLIO_DATA) {
        await savePortfolioItem(port);
      }

      await syncToLocalAndFile({
        portfolioItems: PORTFOLIO_DATA,
        categoryItems: BUSINESS_CATEGORIES,
        heroSlides: HERO_SLIDES,
        companyInfo: COMPANY_INFO
      });
    } catch (err) {
      console.error('Failed to reset to baseline in Firestore:', err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Migrate any Base64 images found in local state / local storage to Firebase Storage & Firestore
   */
  const migrateDataToFirebase = async (): Promise<{ success: boolean; message: string; logs: string[] }> => {
    const logs: string[] = [];
    let migratedCount = 0;
    let failCount = 0;

    try {
      logs.push('[시작] 임시 로컬 이미지 데이터 마이그레이션 진행 중...');

      // 1. Migrate Company About Image
      if (companyInfo.aboutImage && companyInfo.aboutImage.startsWith('data:image')) {
        try {
          logs.push('About 이미지 마이그레이션 중 (Base64 감지)...');
          const uploadRes = await uploadImage(companyInfo.aboutImage, 'site-images/about', 'about-main.jpg');
          const updatedCompany = { 
            ...companyInfo, 
            aboutImage: uploadRes.imageUrl,
            aboutImageStoragePath: uploadRes.storagePath 
          } as any;
          await updateCompanyInfo(updatedCompany);
          migratedCount++;
          logs.push(`[성공] About 대표 이미지 업로드 완료: ${uploadRes.imageUrl}`);
        } catch (err: any) {
          failCount++;
          logs.push(`[실패] About 이미지 업로드 실패: ${err.message}`);
        }
      }

      // 2. Migrate Hero Slides
      const updatedSlides = [...heroSlides];
      let slidesChanged = false;
      for (let i = 0; i < updatedSlides.length; i++) {
        const slide = updatedSlides[i];
        if (slide.imagePath && slide.imagePath.startsWith('data:image')) {
          try {
            logs.push(`슬라이드 0${i + 1} 배경 이미지 마이그레이션 중...`);
            const uploadRes = await uploadImage(slide.imagePath, 'site-images/hero', `hero-slide-0${i + 1}.jpg`);
            updatedSlides[i] = {
              ...slide,
              imagePath: uploadRes.imageUrl,
              storagePath: uploadRes.storagePath
            };
            slidesChanged = true;
            migratedCount++;
            logs.push(`[성공] 슬라이드 0${i + 1} 배경 업로드 완료`);
          } catch (err: any) {
            failCount++;
            logs.push(`[실패] 슬라이드 0${i + 1} 업로드 실패: ${err.message}`);
          }
        }
      }
      if (slidesChanged) {
        await saveHomepageData(updatedSlides);
        setHeroSlides(updatedSlides);
      }

      // 3. Migrate Categories
      const updatedCategories = [...categoryItems];
      for (let i = 0; i < updatedCategories.length; i++) {
        const cat = updatedCategories[i];
        if (cat.image && cat.image.startsWith('data:image')) {
          try {
            logs.push(`카테고리 [${cat.name}] 대표 이미지 마이그레이션 중...`);
            const uploadRes = await uploadImage(cat.image, `site-images/categories/${cat.id}`, `${cat.id}.jpg`);
            const updatedCat = {
              ...cat,
              image: uploadRes.imageUrl,
              storagePath: uploadRes.storagePath
            };
            updatedCategories[i] = updatedCat;
            await saveCategory(updatedCat);
            migratedCount++;
            logs.push(`[성공] 카테고리 [${cat.name}] 업로드 완료`);
          } catch (err: any) {
            failCount++;
            logs.push(`[실패] 카테고리 [${cat.name}] 업로드 실패: ${err.message}`);
          }
        }
      }
      setCategoryItems(updatedCategories);

      // 4. Migrate Portfolios
      const updatedPortfolios = [...portfolioItems];
      for (let i = 0; i < updatedPortfolios.length; i++) {
        const port = updatedPortfolios[i];
        let portChanged = false;
        let bgImage = port.bgImage;
        let bgImageStoragePath = port.bgImageStoragePath;

        if (bgImage && bgImage.startsWith('data:image')) {
          try {
            logs.push(`포트폴리오 [${port.title}] 메인 이미지 마이그레이션 중...`);
            const uploadRes = await uploadImage(bgImage, `site-images/portfolio/${port.id}`, 'main.jpg');
            bgImage = uploadRes.imageUrl;
            bgImageStoragePath = uploadRes.storagePath;
            portChanged = true;
            migratedCount++;
            logs.push(`[성공] 포트폴리오 [${port.title}] 메인 이미지 업로드 완료`);
          } catch (err: any) {
            failCount++;
            logs.push(`[실패] 포트폴리오 [${port.title}] 메인 이미지 업로드 실패: ${err.message}`);
          }
        }

        const detailImages = [...port.detailImages];
        const detailStoragePaths = [...(port.detailImagesStoragePaths || [])];
        for (let j = 0; j < detailImages.length; j++) {
          const detImg = detailImages[j];
          if (detImg && detImg.startsWith('data:image')) {
            try {
              logs.push(`포트폴리오 [${port.title}] 상세 이미지 #${j + 1} 마이그레이션 중...`);
              const uploadRes = await uploadImage(detImg, `site-images/portfolio/${port.id}/details`, `detail-${j + 1}.jpg`);
              detailImages[j] = uploadRes.imageUrl;
              detailStoragePaths[j] = uploadRes.storagePath;
              portChanged = true;
              migratedCount++;
              logs.push(`[성공] 포트폴리오 [${port.title}] 상세 #${j + 1} 업로드 완료`);
            } catch (err: any) {
              failCount++;
              logs.push(`[실패] 포트폴리오 [${port.title}] 상세 #${j + 1} 업로드 실패: ${err.message}`);
            }
          }
        }

        if (portChanged) {
          const finalPort: PortfolioItem = {
            ...port,
            bgImage,
            bgImageStoragePath,
            detailImages,
            detailImagesStoragePaths: detailStoragePaths
          };
          updatedPortfolios[i] = finalPort;
          await savePortfolioItem(finalPort);
        }
      }
      setPortfolioItems(updatedPortfolios);

      // Clean local storage files that were tracking base64s to enforce fresh Firestore states
      localStorage.removeItem('sinki_portfolio');
      localStorage.removeItem('sinki_categories');
      localStorage.removeItem('sinki_slides');
      localStorage.removeItem('sinki_company_info');

      logs.push(`[종료] 마이그레이션 완료. 성공: ${migratedCount}개, 실패: ${failCount}개.`);
      return {
        success: failCount === 0,
        message: `마이그레이션 작업이 완료되었습니다. 성공: ${migratedCount}건, 실패: ${failCount}건.`,
        logs
      };

    } catch (err: any) {
      logs.push(`[오류] 전체 마이그레이션 비정상 종료: ${err.message}`);
      return {
        success: false,
        message: `마이그레이션 진행 중 치명적인 오류 발생: ${err.message}`,
        logs
      };
    }
  };

  return (
    <DataContext.Provider value={{
      portfolioItems,
      categoryItems,
      heroSlides,
      companyInfo,
      isAdminMode,
      isLoading,
      setIsAdminMode: handleSetIsAdminMode,
      updatePortfolio,
      addPortfolio,
      deletePortfolio,
      updateCategory,
      addCategory,
      deleteCategory,
      updateHeroSlide,
      updateAllHeroSlides,
      updateCompanyInfo,
      resetToDefault,
      migrateDataToFirebase,
      refetchData
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
