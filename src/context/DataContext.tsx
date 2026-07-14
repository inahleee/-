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

interface DataContextType {
  portfolioItems: PortfolioItem[];
  categoryItems: CategoryItem[];
  heroSlides: HeroSlide[];
  companyInfo: typeof COMPANY_INFO;
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  updatePortfolio: (item: PortfolioItem) => void;
  addPortfolio: (item: PortfolioItem) => void;
  deletePortfolio: (id: string) => void;
  updateCategory: (item: CategoryItem) => void;
  addCategory: (item: CategoryItem) => void;
  deleteCategory: (id: string) => void;
  updateHeroSlide: (slide: HeroSlide) => void;
  updateCompanyInfo: (info: typeof COMPANY_INFO) => void;
  resetToDefault: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>(() => {
    return (customData as any)?.portfolioItems || PORTFOLIO_DATA;
  });
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>(() => {
    return (customData as any)?.categoryItems || BUSINESS_CATEGORIES;
  });
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => {
    return (customData as any)?.heroSlides || HERO_SLIDES;
  });
  const [companyInfo, setCompanyInfo] = useState<typeof COMPANY_INFO>(() => {
    const data = (customData as any)?.companyInfo;
    return data ? { ...COMPANY_INFO, ...data } : COMPANY_INFO;
  });
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);

  // Sync state helper to backend
  const syncToBackend = async (data: {
    portfolioItems: PortfolioItem[];
    categoryItems: CategoryItem[];
    heroSlides: HeroSlide[];
    companyInfo: typeof COMPANY_INFO;
  }) => {
    try {
      await fetch('/api/site-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    } catch (err) {
      console.error('Failed to sync changes to backend:', err);
    }
  };

  // Load from local storage or defaults on mount, then sync with backend
  useEffect(() => {
    const loadAllData = async () => {
      const storedPortfolio = localStorage.getItem('sinki_portfolio');
      const storedCategories = localStorage.getItem('sinki_categories');
      const storedSlides = localStorage.getItem('sinki_slides');
      const storedCompanyInfo = localStorage.getItem('sinki_company_info');
      const storedAdmin = localStorage.getItem('sinki_admin_mode');

      // Set initial state from localStorage or static defaults (fast load)
      if (storedPortfolio) {
        setPortfolioItems(JSON.parse(storedPortfolio));
      } else {
        setPortfolioItems(PORTFOLIO_DATA);
      }

      if (storedCategories) {
        setCategoryItems(JSON.parse(storedCategories));
      } else {
        setCategoryItems(BUSINESS_CATEGORIES);
      }

      if (storedSlides) {
        setHeroSlides(JSON.parse(storedSlides));
      } else {
        setHeroSlides(HERO_SLIDES);
      }

      if (storedCompanyInfo) {
        setCompanyInfo(JSON.parse(storedCompanyInfo));
      } else {
        setCompanyInfo(COMPANY_INFO);
      }

      if (storedAdmin) {
        setIsAdminMode(JSON.parse(storedAdmin));
      }

      // Fetch dynamic content from server backend to override
      try {
        const res = await fetch('/api/site-data');
        if (res.ok) {
          const remote = await res.json();
          if (remote && Object.keys(remote).length > 0) {
            if (remote.portfolioItems) {
              setPortfolioItems(remote.portfolioItems);
              localStorage.setItem('sinki_portfolio', JSON.stringify(remote.portfolioItems));
            }
            if (remote.categoryItems) {
              setCategoryItems(remote.categoryItems);
              localStorage.setItem('sinki_categories', JSON.stringify(remote.categoryItems));
            }
            if (remote.heroSlides) {
              setHeroSlides(remote.heroSlides);
              localStorage.setItem('sinki_slides', JSON.stringify(remote.heroSlides));
            }
            if (remote.companyInfo) {
              setCompanyInfo(remote.companyInfo);
              localStorage.setItem('sinki_company_info', JSON.stringify(remote.companyInfo));
            }
          }
        }
      } catch (err) {
        console.warn('Could not load dynamic data from server. Using local/static fallback.', err);
      }
    };

    loadAllData();
  }, []);

  // Sync state helpers to localStorage & Backend
  const savePortfolio = async (items: PortfolioItem[]) => {
    setPortfolioItems(items);
    localStorage.setItem('sinki_portfolio', JSON.stringify(items));
    await syncToBackend({ portfolioItems: items, categoryItems, heroSlides, companyInfo });
  };

  const saveCategories = async (items: CategoryItem[]) => {
    setCategoryItems(items);
    localStorage.setItem('sinki_categories', JSON.stringify(items));
    await syncToBackend({ portfolioItems, categoryItems: items, heroSlides, companyInfo });
  };

  const saveSlides = async (slides: HeroSlide[]) => {
    setHeroSlides(slides);
    localStorage.setItem('sinki_slides', JSON.stringify(slides));
    await syncToBackend({ portfolioItems, categoryItems, heroSlides: slides, companyInfo });
  };

  const saveCompanyInfo = async (info: typeof COMPANY_INFO) => {
    setCompanyInfo(info);
    localStorage.setItem('sinki_company_info', JSON.stringify(info));
    await syncToBackend({ portfolioItems, categoryItems, heroSlides, companyInfo: info });
  };

  const handleSetIsAdminMode = (admin: boolean) => {
    setIsAdminMode(admin);
    localStorage.setItem('sinki_admin_mode', JSON.stringify(admin));
  };

  // Portfolio actions
  const updatePortfolio = (item: PortfolioItem) => {
    const updated = portfolioItems.map(p => p.id === item.id ? item : p);
    savePortfolio(updated);
  };

  const addPortfolio = (item: PortfolioItem) => {
    const updated = [...portfolioItems, item];
    savePortfolio(updated);
  };

  const deletePortfolio = (id: string) => {
    const updated = portfolioItems.filter(p => p.id !== id);
    savePortfolio(updated);
  };

  // Category actions
  const updateCategory = (item: CategoryItem) => {
    const updated = categoryItems.map(c => c.id === item.id ? item : c);
    saveCategories(updated);
  };

  const addCategory = (item: CategoryItem) => {
    const updated = [...categoryItems, item];
    saveCategories(updated);
  };

  const deleteCategory = (id: string) => {
    const updated = categoryItems.filter(c => c.id !== id);
    saveCategories(updated);
  };

  // Slides action
  const updateHeroSlide = (slide: HeroSlide) => {
    const updated = heroSlides.map(s => s.id === slide.id ? slide : s);
    saveSlides(updated);
  };

  // Company info action
  const updateCompanyInfo = (info: typeof COMPANY_INFO) => {
    saveCompanyInfo(info);
  };

  // Reset helper
  const resetToDefault = async () => {
    localStorage.removeItem('sinki_portfolio');
    localStorage.removeItem('sinki_categories');
    localStorage.removeItem('sinki_slides');
    localStorage.removeItem('sinki_company_info');
    
    setPortfolioItems(PORTFOLIO_DATA);
    setCategoryItems(BUSINESS_CATEGORIES);
    setHeroSlides(HERO_SLIDES);
    setCompanyInfo(COMPANY_INFO);

    // Reset on server too
    await syncToBackend({
      portfolioItems: PORTFOLIO_DATA,
      categoryItems: BUSINESS_CATEGORIES,
      heroSlides: HERO_SLIDES,
      companyInfo: COMPANY_INFO
    });
  };

  return (
    <DataContext.Provider value={{
      portfolioItems,
      categoryItems,
      heroSlides,
      companyInfo,
      isAdminMode,
      setIsAdminMode: handleSetIsAdminMode,
      updatePortfolio,
      addPortfolio,
      deletePortfolio,
      updateCategory,
      addCategory,
      deleteCategory,
      updateHeroSlide,
      updateCompanyInfo,
      resetToDefault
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
