import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { PortfolioItem, CategoryItem } from '../types';
import { 
  Save, Plus, Trash2, Edit, RefreshCw, Sliders, Folder, 
  Settings, LogOut, Check, Eye, Info, FileText, AlertTriangle, Layout,
  Lock, EyeOff, Upload, Image, Link
} from 'lucide-react';

interface AdminConsoleProps {
  onNavigate: (target: string) => void;
}

export default function AdminConsole({ onNavigate }: AdminConsoleProps) {
  const {
    portfolioItems,
    categoryItems,
    heroSlides,
    companyInfo,
    addPortfolio,
    updatePortfolio,
    deletePortfolio,
    addCategory,
    updateCategory,
    deleteCategory,
    updateHeroSlide,
    updateCompanyInfo,
    resetToDefault
  } = useData();

  // --- Security Auth Gate State ---
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem('sinki_admin_auth') === 'true';
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminId.trim() === 'admin' && adminPassword === 'sinki1234') {
      setIsLoggedIn(true);
      sessionStorage.setItem('sinki_admin_auth', 'true');
      setLoginError('');
    } else {
      setLoginError('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('sinki_admin_auth');
    onNavigate('home');
  };

  const [activeTab, setActiveTab] = useState<'portfolio' | 'categories' | 'slides' | 'company' | 'sync'>('portfolio');
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [showAddPortfolio, setShowAddPortfolio] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // --- Portfolio Form State ---
  const [portForm, setPortForm] = useState<Partial<PortfolioItem>>({
    title: '',
    slug: '',
    category: '',
    subtitle: '',
    description: '',
    bgImage: '',
    projectBackground: '',
    planningDirection: '',
    mainProducts: [''],
    designPoints: [''],
    detailImages: ['']
  });

  // --- Category Form State ---
  const [catForm, setCatForm] = useState<Partial<CategoryItem>>({
    name: '',
    engName: '',
    image: ''
  });

  // --- Info Alerts ---
  const triggerSuccessAlert = (message: string) => {
    setSaveSuccess(message);
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  // --- Portfolio Operations ---
  const handleEditPortfolio = (item: PortfolioItem) => {
    setEditingPortfolioId(item.id);
    setPortForm(item);
    setShowAddPortfolio(true);
  };

  const handleNewPortfolio = () => {
    setEditingPortfolioId(null);
    setPortForm({
      title: '',
      slug: '',
      category: 'CHARACTER GOODS',
      subtitle: '',
      description: '',
      bgImage: '',
      projectBackground: '',
      planningDirection: '',
      mainProducts: [''],
      designPoints: [''],
      detailImages: ['']
    });
    setShowAddPortfolio(true);
  };

  const handleSavePortfolioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portForm.title || !portForm.slug) {
      alert('프로젝트 제목과 슬러그(URL 주소)는 필수 입력 사항입니다.');
      return;
    }

    // Clean arrays
    const cleanProducts = (portForm.mainProducts || []).filter(p => p.trim() !== '');
    const cleanPoints = (portForm.designPoints || []).filter(p => p.trim() !== '');
    const cleanDetails = (portForm.detailImages || []).filter(img => img.trim() !== '');

    const finalItem: PortfolioItem = {
      id: editingPortfolioId || `port-${Date.now()}`,
      slug: portForm.slug || '',
      title: portForm.title || '',
      category: portForm.category || 'CHARACTER GOODS',
      subtitle: portForm.subtitle || '',
      description: portForm.description || '',
      bgImage: portForm.bgImage || '/images/portfolio/busan-train.jpg',
      projectBackground: portForm.projectBackground || '',
      planningDirection: portForm.planningDirection || '',
      mainProducts: cleanProducts.length > 0 ? cleanProducts : ['샘플 제작 제품'],
      designPoints: cleanPoints.length > 0 ? cleanPoints : ['정교한 자수 마감 처리'],
      detailImages: cleanDetails.length > 0 ? cleanDetails : []
    };

    if (editingPortfolioId) {
      updatePortfolio(finalItem);
      triggerSuccessAlert('포트폴리오 프로젝트가 성공적으로 수정되었습니다.');
    } else {
      addPortfolio(finalItem);
      triggerSuccessAlert('새로운 포트폴리오 프로젝트가 등록되었습니다.');
    }

    setShowAddPortfolio(false);
    setEditingPortfolioId(null);
  };

  const handleDeletePortfolioItem = (id: string) => {
    if (confirm('정말로 이 포트폴리오를 삭제하시겠습니까?')) {
      deletePortfolio(id);
      triggerSuccessAlert('포트폴리오가 성공적으로 삭제되었습니다.');
    }
  };

  // --- Category Operations ---
  const handleEditCategory = (item: CategoryItem) => {
    setEditingCategoryId(item.id);
    setCatForm(item);
    setShowAddCategory(true);
  };

  const handleNewCategory = () => {
    setEditingCategoryId(null);
    setCatForm({
      name: '',
      engName: '',
      image: ''
    });
    setShowAddCategory(true);
  };

  const handleSaveCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name || !catForm.engName) {
      alert('카테고리 한글명과 영문명은 필수 입력 사항입니다.');
      return;
    }

    const finalItem: CategoryItem = {
      id: editingCategoryId || `cat-${Date.now()}`,
      name: catForm.name || '',
      engName: catForm.engName || '',
      image: catForm.image || '/images/categories/category-01.jpg'
    };

    if (editingCategoryId) {
      updateCategory(finalItem);
      triggerSuccessAlert('카테고리가 성공적으로 수정되었습니다.');
    } else {
      addCategory(finalItem);
      triggerSuccessAlert('새로운 카테고리가 등록되었습니다.');
    }

    setShowAddCategory(false);
    setEditingCategoryId(null);
  };

  const handleCategoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_DIM = 1200;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          setCatForm(prev => ({ ...prev, image: compressedBase64 }));
          triggerSuccessAlert('카테고리 대표 이미지가 성공적으로 업로드되었습니다.');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAboutFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_DIM = 1200;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          updateCompanyInfo({ ...companyInfo, aboutImage: compressedBase64 });
          triggerSuccessAlert('About 대표 이미지가 성공적으로 업로드되었습니다.');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const PRESET_CAT_IMAGES = [
    { name: '봉제 인형 & 키링', url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80' },
    { name: '아크릴 & 메탈 굿즈', url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80' },
    { name: '패키지 & 식품 패키지', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80' },
    { name: '주얼리 & 패션 소품', url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
    { name: '의류 & 패브릭', url: 'https://images.unsplash.com/photo-1519751138087-5bf79df62d5b?auto=format&fit=crop&w=800&q=80' },
    { name: '매장 & 공간 연출', url: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleDeleteCategoryItem = (id: string) => {
    if (confirm('정말로 이 카테고리를 삭제하시겠습니까?')) {
      deleteCategory(id);
      triggerSuccessAlert('카테고리가 성공적으로 삭제되었습니다.');
    }
  };

  // --- Curated Preset Images for Beautiful UX ---
  const PRESET_IMAGES = [
    { name: '금속 자수 키링', url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80' },
    { name: '친환경 에코백', url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80' },
    { name: '디자인 문구 & 포스터', url: 'https://images.unsplash.com/photo-1519751138087-5bf79df62d5b?auto=format&fit=crop&w=800&q=80' },
    { name: '프리미엄 텀블러', url: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80' },
    { name: '고급 패키지 박스', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80' },
    { name: '감성 향초/디퓨저', url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isMain: boolean, index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Smart downscaling to max 1200px dimension
        const MAX_DIM = 1200;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Compress to JPEG with 0.75 quality for lightweight storage with high fidelity
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          
          if (isMain) {
            setPortForm(prev => ({ ...prev, bgImage: compressedBase64 }));
          } else if (index !== undefined) {
            handleArrayChange('detailImages', index, compressedBase64);
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);

    // Reset target value so selecting the same file again triggers onChange
    e.target.value = '';
  };

  const handleHeroFileChange = (e: React.ChangeEvent<HTMLInputElement>, slide: any, idx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_DIM = 1200;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          updateHeroSlide({ ...slide, imagePath: compressedBase64 });
          triggerSuccessAlert(`슬라이드 0${idx + 1} 배경 이미지가 성공적으로 업로드되었습니다.`);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // --- Dynamic Array Helpers ---
  const handleArrayChange = (field: 'mainProducts' | 'designPoints' | 'detailImages', index: number, value: string) => {
    setPortForm(prev => {
      const arr = [...(prev[field] || [])];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const addArrayItem = (field: 'mainProducts' | 'designPoints' | 'detailImages') => {
    setPortForm(prev => {
      const arr = [...(prev[field] || []), ''];
      return { ...prev, [field]: arr };
    });
  };

  const removeArrayItem = (field: 'mainProducts' | 'designPoints' | 'detailImages', index: number) => {
    setPortForm(prev => {
      const arr = [...(prev[field] || [])];
      arr.splice(index, 1);
      return { ...prev, [field]: arr };
    });
  };

  // --- Settings/Reset Operations ---
  const handleResetToDefault = () => {
    if (confirm('주의: 모든 수정 데이터가 초기화되고 기본 데모 상태로 원복됩니다. 진행하시겠습니까?')) {
      resetToDefault();
      triggerSuccessAlert('초기 설정 데이터로 원복되었습니다.');
    }
  };

  // --- Admin Security Guard Render ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-brand-surface flex items-center justify-center p-6 relative overflow-hidden pt-32 pb-24">
        {/* Decorative background shapes */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary-light/40 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none animate-float-reverse" />

        <div className="w-full max-w-md bg-white rounded-xl border border-brand-border shadow-xl relative z-10 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-brand-text text-white p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/20 to-transparent pointer-events-none" />
            
            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/20 backdrop-blur-xs">
              <Lock className="w-6 h-6 text-brand-primary" />
            </div>
            
            <span className="text-[10px] font-bold tracking-widest uppercase text-brand-primary font-mono block mb-1">
              SINKI SECURITY GATEWAY
            </span>
            <h2 className="text-xl font-black tracking-tight">
              관리자 보안 로그인
            </h2>
            <p className="text-white/60 text-xs mt-1.5 leading-relaxed">
              콘텐츠 관리 및 시스템 수정을 위해 관리자 인증이 필요합니다.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="p-8 space-y-6">
            {loginError && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600 text-xs font-bold animate-shake">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-4">
              {/* ID Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-text block">
                  관리자 계정 ID
                </label>
                <input
                  type="text"
                  required
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="아이디를 입력하세요"
                  className="w-full px-4 py-3 rounded border border-brand-border text-sm focus:ring-1 focus:ring-brand-primary focus:border-brand-primary focus:outline-hidden transition-all duration-200"
                />
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-text block">
                  비밀번호 (Password)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="비밀번호를 입력하세요"
                    className="w-full pl-4 pr-11 py-3 rounded border border-brand-border text-sm focus:ring-1 focus:ring-brand-primary focus:border-brand-primary focus:outline-hidden transition-all duration-200 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-text-sub hover:text-brand-text cursor-pointer transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary-dark text-white rounded font-bold text-sm tracking-wide shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>로그인 완료</span>
            </button>

            {/* Help Info & Trial Credentials Banner */}
            <div className="p-4 bg-brand-surface rounded-lg border border-brand-border/80 space-y-1.5">
              <span className="text-[10px] font-bold text-brand-primary tracking-wider uppercase font-mono block">
                DEMO TEST CREDENTIALS
              </span>
              <div className="flex items-center justify-between text-xs text-brand-text-sub font-mono">
                <span>ID: <strong className="text-brand-text">admin</strong></span>
                <span>PW: <strong className="text-brand-text">sinki1234</strong></span>
              </div>
            </div>

            {/* Back Button */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full py-2.5 border border-brand-border hover:bg-brand-surface text-brand-text-sub hover:text-brand-text rounded text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>← 메인 화면으로 가기</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-surface pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* 상단 알림 */}
        {saveSuccess && (
          <div className="fixed top-24 right-6 bg-emerald-600 text-white px-6 py-4 rounded-lg shadow-xl z-50 flex items-center gap-3 animate-fade-in text-sm font-bold">
            <Check className="w-5 h-5" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {/* 대시보드 헤더 */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 border-b border-brand-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-[10px] font-bold tracking-widest font-mono">
                SINKI ADMIN PORTAL
              </span>
              <span className="text-[10px] font-semibold text-brand-text-sub flex items-center gap-1 font-mono">
                ● LIVE DATABASE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-brand-text tracking-tight">
              홈페이지 콘텐츠 통합 관리
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleResetToDefault}
              className="px-4 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>데이터 초기화</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-lg bg-brand-text text-white hover:bg-brand-text/90 text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>관리자 나가기</span>
            </button>
          </div>
        </div>

        {/* 중앙 워크스페이스 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* 1. 사이드 메뉴 탭 */}
          <div className="space-y-1">
            <button
              onClick={() => { setActiveTab('portfolio'); setShowAddPortfolio(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer text-left ${activeTab === 'portfolio' ? 'bg-brand-primary text-white shadow-md shadow-blue-100' : 'bg-white border border-brand-border text-brand-text-sub hover:text-brand-primary'}`}
            >
              <Folder className="w-4 h-4" />
              <span>포트폴리오 프로젝트 관리</span>
              <span className={`ml-auto font-mono text-[10px] font-bold px-2 py-0.5 rounded ${activeTab === 'portfolio' ? 'bg-white/20 text-white' : 'bg-brand-surface text-brand-text'}`}>
                {portfolioItems.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('categories'); setShowAddCategory(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer text-left ${activeTab === 'categories' ? 'bg-brand-primary text-white shadow-md shadow-blue-100' : 'bg-white border border-brand-border text-brand-text-sub hover:text-brand-primary'}`}
            >
              <Sliders className="w-4 h-4" />
              <span>비즈니스 카테고리 관리</span>
              <span className={`ml-auto font-mono text-[10px] font-bold px-2 py-0.5 rounded ${activeTab === 'categories' ? 'bg-white/20 text-white' : 'bg-brand-surface text-brand-text'}`}>
                {categoryItems.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('slides'); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer text-left ${activeTab === 'slides' ? 'bg-brand-primary text-white shadow-md shadow-blue-100' : 'bg-white border border-brand-border text-brand-text-sub hover:text-brand-primary'}`}
            >
              <Layout className="w-4 h-4" />
              <span>히어로 배너 & 문구 수정</span>
            </button>

            <button
              onClick={() => { setActiveTab('company'); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer text-left ${activeTab === 'company' ? 'bg-brand-primary text-white shadow-md shadow-blue-100' : 'bg-white border border-brand-border text-brand-text-sub hover:text-brand-primary'}`}
            >
              <Settings className="w-4 h-4" />
              <span>회사 정보 & 홈 About 수정</span>
            </button>

            <button
              onClick={() => { setActiveTab('sync'); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer text-left ${activeTab === 'sync' ? 'bg-brand-primary text-white shadow-md shadow-blue-100' : 'bg-white border border-brand-border text-brand-text-sub hover:text-brand-primary'}`}
            >
              <Upload className="w-4 h-4" />
              <span>데이터 백업 & 배포 동기화</span>
            </button>
          </div>

          {/* 2. 메인 컨텐츠 영역 */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-brand-border shadow-xs overflow-hidden">
              
              {/* --- PORTFOLIO TAB --- */}
              {activeTab === 'portfolio' && (
                <div>
                  {!showAddPortfolio ? (
                    <div className="p-6 md:p-8">
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h2 className="text-lg font-bold text-brand-text">프로젝트 목록</h2>
                          <p className="text-xs text-brand-text-sub">실제 홈페이지 포트폴리오 보드와 슬라이드에 반영되는 굿즈 제작 사례 데이터입니다.</p>
                        </div>
                        <button
                          onClick={handleNewPortfolio}
                          className="px-4 py-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary-hover text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>신규 등록</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {portfolioItems.map((item, index) => (
                          <div 
                            key={item.id}
                            className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg border border-brand-border hover:border-brand-primary/30 bg-brand-surface/20 hover:bg-white transition-all gap-4"
                          >
                            <div className="flex items-center gap-4">
                              <span className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary font-mono text-xs font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-sm font-bold text-brand-text">{item.title}</h3>
                                  <span className="px-2 py-0.5 rounded bg-brand-primary-light text-brand-primary text-[9px] font-extrabold tracking-wide">
                                    {item.category}
                                  </span>
                                </div>
                                <p className="text-[11px] text-brand-text-sub font-mono mt-0.5">/portfolio/{item.slug}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-center">
                              <button
                                onClick={() => handleEditPortfolio(item)}
                                className="p-2 text-brand-text-sub hover:text-brand-primary hover:bg-brand-surface rounded transition-all cursor-pointer"
                                title="수정"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeletePortfolioItem(item.id)}
                                className="p-2 text-brand-text-sub hover:text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer"
                                title="삭제"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSavePortfolioSubmit} className="p-6 md:p-8 space-y-6">
                      <div className="flex justify-between items-center border-b border-brand-border pb-4">
                        <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
                          <FileText className="w-5 h-5 text-brand-primary" />
                          <span>{editingPortfolioId ? '포트폴리오 정보 수정' : '새로운 포트폴리오 등록'}</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => { setShowAddPortfolio(false); setEditingPortfolioId(null); }}
                          className="text-xs text-brand-text-sub hover:text-brand-text font-bold"
                        >
                          취소하고 목록으로
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">프로젝트 명 (한글)</label>
                          <input
                            type="text"
                            value={portForm.title}
                            onChange={(e) => setPortForm(prev => ({ ...prev, title: e.target.value }))}
                            placeholder="예: 서울 마스코트 에디션"
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">URL 식별 슬러그 (영문)</label>
                          <input
                            type="text"
                            value={portForm.slug}
                            onChange={(e) => setPortForm(prev => ({ ...prev, slug: e.target.value }))}
                            placeholder="예: seoul-mascot-edition"
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">카테고리 분류</label>
                          <input
                            type="text"
                            value={portForm.category}
                            onChange={(e) => setPortForm(prev => ({ ...prev, category: e.target.value }))}
                            placeholder="예: CHARACTER GOODS, LOCAL EDITION"
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">한 줄 요약 정보</label>
                          <input
                            type="text"
                            value={portForm.subtitle}
                            onChange={(e) => setPortForm(prev => ({ ...prev, subtitle: e.target.value }))}
                            placeholder="예: 한양 마스코트를 고급 메탈과 자수 키링으로 표현한 컬렉션"
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">프로젝트 상세 설명 (메인 텍스트)</label>
                        <textarea
                          rows={3}
                          value={portForm.description}
                          onChange={(e) => setPortForm(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="소비자들의 소장 욕구를 어떻게 자극하고, 어떤 브랜드 효과를 거두었는지 자세히 기술하세요."
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">기획 배경 및 개요</label>
                          <textarea
                            rows={3}
                            value={portForm.projectBackground}
                            onChange={(e) => setPortForm(prev => ({ ...prev, projectBackground: e.target.value }))}
                            placeholder="어떤 필요와 목적에 의해 본 기획 프로젝트가 착수되었는지 기재하세요."
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden resize-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">기획 및 연출 방향</label>
                          <textarea
                            rows={3}
                            value={portForm.planningDirection}
                            onChange={(e) => setPortForm(prev => ({ ...prev, planningDirection: e.target.value }))}
                            placeholder="디자인 및 제작 완성도 고도화를 위해 어떤 솔루션이 도입되었는지 작성하세요."
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden resize-none"
                          />
                        </div>
                      </div>

                      {/* --- PREMIUM IMAGE BANNER UPLOAD & GALLERY EDITOR --- */}
                      <div className="space-y-6 border-t border-brand-border pt-6">
                        <div>
                          <h3 className="text-xs font-bold text-brand-text flex items-center gap-1.5 mb-2">
                            <Image className="w-4 h-4 text-brand-primary" />
                            <span>1. 대표 배경 이미지 (메인 배너)</span>
                          </h3>
                          <p className="text-[11px] text-brand-text-sub mb-3">
                            포트폴리오 카드 커버 및 상세화면 최상단 메인 비주얼 배너로 표출될 핵심 대표 이미지입니다.
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* 프리뷰 영역 */}
                            <div className="relative h-44 bg-brand-surface rounded-lg overflow-hidden border border-brand-border flex flex-col items-center justify-center group shadow-2xs">
                              {portForm.bgImage ? (
                                <>
                                  <img 
                                    src={portForm.bgImage} 
                                    alt="메인 배너 프리뷰" 
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80';
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                    <button
                                      type="button"
                                      onClick={() => setPortForm(prev => ({ ...prev, bgImage: '' }))}
                                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shadow-md"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>이미지 지우기</span>
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center p-4">
                                  <Image className="w-8 h-8 text-brand-text-sub/40 mx-auto mb-2" />
                                  <span className="text-xs text-brand-text-sub/80 font-bold block">등록된 이미지가 없습니다</span>
                                  <span className="text-[10px] text-brand-text-sub/50 mt-1 block">PC 파일 혹은 추천 프리셋을 선택하세요</span>
                                </div>
                              )}
                            </div>

                            {/* 컨트롤 영역 */}
                            <div className="space-y-3 flex flex-col justify-between">
                              <div className="space-y-2">
                                {/* 파일 직접 업로드 */}
                                <div>
                                  <label htmlFor="main-bg-upload" className="w-full px-4 py-2 bg-brand-surface hover:bg-brand-primary-light border border-brand-border text-brand-text hover:text-brand-primary rounded text-xs font-bold transition-all duration-200 cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-3xs">
                                    <Upload className="w-3.5 h-3.5 text-brand-primary" />
                                    <span>PC에서 이미지 파일 선택</span>
                                  </label>
                                  <input 
                                    id="main-bg-upload"
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => handleFileChange(e, true)}
                                  />
                                </div>

                                {/* 직접 URL 입력 */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-brand-text-sub">웹 이미지 URL 주소 직접 입력</label>
                                  <div className="relative">
                                    <input
                                      type="text"
                                      value={portForm.bgImage || ''}
                                      onChange={(e) => setPortForm(prev => ({ ...prev, bgImage: e.target.value }))}
                                      placeholder="https://images.unsplash.com/..."
                                      className="w-full pl-8 pr-4 py-2 rounded border border-brand-border text-[11px] focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                                    />
                                    <Link className="w-3.5 h-3.5 text-brand-text-sub/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                  </div>
                                </div>
                              </div>

                              {/* 프리셋 추천 이미지들 */}
                              <div className="space-y-1">
                                <span className="text-[9px] font-bold text-brand-primary tracking-wider block uppercase font-mono">
                                  ★ SINKI PREMIUM PRESETS (권장 고해상도 테마)
                                </span>
                                <div className="grid grid-cols-3 gap-1">
                                  {PRESET_IMAGES.map((preset, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => setPortForm(prev => ({ ...prev, bgImage: preset.url }))}
                                      className="px-1.5 py-0.5 bg-brand-surface border border-brand-border hover:border-brand-primary/50 text-[10px] font-bold text-brand-text hover:text-brand-primary rounded truncate text-left transition-all"
                                      title={preset.name}
                                    >
                                      {preset.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 상세 갤러리 이미지 관리 */}
                        <div>
                          <div className="flex justify-between items-center mb-1.5">
                            <h3 className="text-xs font-bold text-brand-text flex items-center gap-1.5">
                              <Image className="w-4 h-4 text-brand-primary" />
                              <span>2. 상세 소개 기획 이미지 리스트 ({portForm.detailImages?.length || 0})</span>
                            </h3>
                            <button
                              type="button"
                              onClick={() => addArrayItem('detailImages')}
                              className="px-2.5 py-1 bg-brand-surface hover:bg-brand-primary-light text-brand-primary text-[10px] font-bold rounded flex items-center gap-1 cursor-pointer transition-all border border-brand-border hover:border-brand-primary/30"
                            >
                              <Plus className="w-3 h-3" />
                              <span>상세 이미지 슬라이드 추가</span>
                            </button>
                          </div>
                          <p className="text-[11px] text-brand-text-sub mb-4">
                            포트폴리오 상세 레이아웃 하단에 바둑판/스택형 갤러리로 표출될 기획 상세 컷들입니다.
                          </p>

                          {/* 상세 이미지 리스트 영역 */}
                          {(!portForm.detailImages || portForm.detailImages.length === 0) ? (
                            <div className="p-6 bg-brand-surface/40 rounded-lg border border-dashed border-brand-border text-center">
                              <span className="text-xs text-brand-text-sub">추가된 상세 갤러리 배너 이미지가 없습니다. 우상단의 추가 버튼을 눌러 등록해주세요.</span>
                            </div>
                          ) : (
                            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 border border-brand-border/40 p-4 rounded-lg bg-brand-surface/20">
                              {portForm.detailImages.map((imgUrl, idx) => (
                                <div key={idx} className="flex flex-col sm:flex-row gap-3 p-3 bg-white border border-brand-border rounded-lg relative group shadow-3xs">
                                  {/* 삭제 단축 버튼 */}
                                  <button
                                    type="button"
                                    onClick={() => removeArrayItem('detailImages', idx)}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center border border-red-200 shadow-xs cursor-pointer transition-all z-10"
                                    title="이 이미지 항목 삭제"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>

                                  {/* 썸네일 */}
                                  <div className="w-full sm:w-24 h-16 bg-brand-surface rounded overflow-hidden border border-brand-border flex items-center justify-center shrink-0">
                                    {imgUrl ? (
                                      <img src={imgUrl} alt={`상세 #${idx + 1}`} className="w-full h-full object-cover" />
                                    ) : (
                                      <Image className="w-5 h-5 text-brand-text-sub/40" />
                                    )}
                                  </div>

                                  {/* 세부 옵션 컨트롤 */}
                                  <div className="flex-1 space-y-2">
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      {/* 직접 파일 로드 */}
                                      <label htmlFor={`detail-bg-upload-${idx}`} className="px-3 py-1.5 bg-brand-surface hover:bg-brand-primary-light border border-brand-border text-brand-text hover:text-brand-primary rounded text-[10px] font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 shrink-0">
                                        <Upload className="w-3 h-3" />
                                        <span>PC 파일</span>
                                      </label>
                                      <input 
                                        id={`detail-bg-upload-${idx}`}
                                        type="file" 
                                        accept="image/*" 
                                        className="hidden" 
                                        onChange={(e) => handleFileChange(e, false, idx)}
                                      />

                                      {/* 주소 필드 */}
                                      <div className="relative flex-1">
                                        <input
                                          type="text"
                                          value={imgUrl}
                                          onChange={(e) => handleArrayChange('detailImages', idx, e.target.value)}
                                          placeholder={`상세 컷 #${idx + 1} 주소 (https://...)`}
                                          className="w-full pl-7 pr-3 py-1.5 rounded border border-brand-border text-[10px] focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                                        />
                                        <Link className="w-3 h-3 text-brand-text-sub/50 absolute left-2 top-1/2 -translate-y-1/2" />
                                      </div>
                                    </div>

                                    {/* 상세용 프리셋 */}
                                    <div className="flex flex-wrap gap-1 items-center">
                                      <span className="text-[9px] text-brand-primary font-bold mr-1">프리셋 로드:</span>
                                      {PRESET_IMAGES.map((preset, pIdx) => (
                                        <button
                                          key={pIdx}
                                          type="button"
                                          onClick={() => handleArrayChange('detailImages', idx, preset.url)}
                                          className="px-1.5 py-0.5 bg-brand-surface hover:border-brand-primary/50 text-[9px] text-brand-text hover:text-brand-primary border border-brand-border rounded truncate"
                                        >
                                          {preset.name}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 배열 관리 (실제 개발 품목) */}
                      <div className="space-y-2 border-t border-brand-border pt-4">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-brand-text">실제 출하 품목 목록</label>
                          <button
                            type="button"
                            onClick={() => addArrayItem('mainProducts')}
                            className="px-2 py-1 bg-brand-surface hover:bg-brand-primary-light text-brand-primary text-[10px] font-bold rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>품목 추가</span>
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {(portForm.mainProducts || []).map((prod, idx) => (
                            <div key={idx} className="flex gap-2">
                              <input
                                type="text"
                                value={prod}
                                onChange={(e) => handleArrayChange('mainProducts', idx, e.target.value)}
                                placeholder={`품목 #${idx + 1}`}
                                className="flex-1 px-4 py-2 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                              />
                              <button
                                type="button"
                                onClick={() => removeArrayItem('mainProducts', idx)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 핵심 공법 */}
                      <div className="space-y-2 border-t border-brand-border pt-4">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-brand-text">소재 선정 및 디자인 핵심 공법</label>
                          <button
                            type="button"
                            onClick={() => addArrayItem('designPoints')}
                            className="px-2 py-1 bg-brand-surface hover:bg-brand-primary-light text-brand-primary text-[10px] font-bold rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>핵심 포인트 추가</span>
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {(portForm.designPoints || []).map((pt, idx) => (
                            <div key={idx} className="flex gap-2">
                              <input
                                type="text"
                                value={pt}
                                onChange={(e) => handleArrayChange('designPoints', idx, e.target.value)}
                                placeholder={`핵심 기술 및 소재 포인트 #${idx + 1}`}
                                className="flex-1 px-4 py-2 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                              />
                              <button
                                type="button"
                                onClick={() => removeArrayItem('designPoints', idx)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => { setShowAddPortfolio(false); setEditingPortfolioId(null); }}
                          className="px-5 py-2.5 rounded-lg border border-brand-border text-brand-text-sub hover:bg-brand-surface text-xs font-bold transition-all cursor-pointer"
                        >
                          취소
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary-hover text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100"
                        >
                          <Save className="w-4 h-4" />
                          <span>프로젝트 데이터 저장</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* --- CATEGORIES TAB --- */}
              {activeTab === 'categories' && (
                <div>
                  {!showAddCategory ? (
                    <div className="p-6 md:p-8">
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h2 className="text-lg font-bold text-brand-text">비즈니스 카테고리 목록</h2>
                          <p className="text-xs text-brand-text-sub">홈페이지 메인 및 사업 영역에 표시되는 핵심 제품 제조 영역 분류군 데이터입니다.</p>
                        </div>
                        <button
                          onClick={handleNewCategory}
                          className="px-4 py-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary-hover text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>신규 등록</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {categoryItems.map((item, index) => (
                          <div 
                            key={item.id}
                            className="p-5 rounded-lg border border-brand-border bg-brand-surface/20 hover:border-brand-primary/30 hover:bg-white transition-all flex flex-col justify-between h-40"
                          >
                            <div>
                              <span className="text-[10px] font-bold text-brand-primary font-mono tracking-wider">
                                CATEGORY {index + 1}
                              </span>
                              <h3 className="text-sm font-bold text-brand-text mt-1">{item.name}</h3>
                              <p className="text-[11px] text-brand-text-sub font-mono mt-0.5">{item.engName}</p>
                            </div>
                            <div className="flex justify-end gap-2 border-t border-brand-border/40 pt-3">
                              <button
                                onClick={() => handleEditCategory(item)}
                                className="p-1.5 text-brand-text-sub hover:text-brand-primary hover:bg-brand-surface rounded transition-all cursor-pointer text-xs font-bold flex items-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>수정</span>
                              </button>
                              <button
                                onClick={() => handleDeleteCategoryItem(item.id)}
                                className="p-1.5 text-brand-text-sub hover:text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer text-xs font-bold flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>삭제</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveCategorySubmit} className="p-6 md:p-8 space-y-6">
                      <div className="flex justify-between items-center border-b border-brand-border pb-4">
                        <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
                          <Sliders className="w-5 h-5 text-brand-primary" />
                          <span>{editingCategoryId ? '카테고리 정보 수정' : '새로운 카테고리 등록'}</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => { setShowAddCategory(false); setEditingCategoryId(null); }}
                          className="text-xs text-brand-text-sub hover:text-brand-text font-bold"
                        >
                          취소하고 목록으로
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left Column: Text inputs */}
                        <div className="lg:col-span-7 space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-brand-text">카테고리 한글명</label>
                            <input
                              type="text"
                              value={catForm.name}
                              onChange={(e) => setCatForm(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="예: 실리콘 악세서리"
                              className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                              required
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-brand-text">카테고리 영문명 (서브 타이틀)</label>
                            <input
                              type="text"
                              value={catForm.engName}
                              onChange={(e) => setCatForm(prev => ({ ...prev, engName: e.target.value }))}
                              placeholder="예: Silicone Accessories"
                              className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                              required
                            />
                          </div>
                        </div>

                        {/* Right Column: Image inputs */}
                        <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-brand-border/60 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
                          <div className="space-y-3">
                            <label className="text-xs font-bold text-brand-text flex items-center gap-1.5">
                              <Image className="w-4 h-4 text-brand-primary" />
                              <span>카테고리 대표 이미지</span>
                            </label>

                            {/* Preview Area */}
                            <div className="relative h-32 bg-brand-surface rounded overflow-hidden border border-brand-border flex items-center justify-center group shadow-2xs">
                              {catForm.image ? (
                                <img 
                                  src={catForm.image} 
                                  alt="카테고리 대표 이미지"
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80';
                                  }}
                                />
                              ) : (
                                <div className="text-center p-4">
                                  <Image className="w-7 h-7 text-brand-text-sub/40 mx-auto mb-1.5" />
                                  <span className="text-[11px] text-brand-text-sub font-bold block">등록된 대표 이미지가 없습니다</span>
                                </div>
                              )}
                            </div>

                            {/* PC File Selector Button */}
                            <div className="flex gap-2">
                              <label 
                                htmlFor="cat-img-upload" 
                                className="w-full px-3 py-2 bg-brand-surface hover:bg-brand-primary-light border border-brand-border text-brand-text hover:text-brand-primary rounded text-xs font-bold transition-all duration-200 cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-3xs"
                              >
                                <Upload className="w-3.5 h-3.5 text-brand-primary" />
                                <span>PC에서 이미지 파일 선택</span>
                              </label>
                              <input 
                                id="cat-img-upload"
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={handleCategoryFileChange}
                              />
                            </div>

                            {/* Direct URL input */}
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-text-sub">웹 이미지 URL 주소 직접 입력</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={catForm.image || ''}
                                  onChange={(e) => {
                                    setCatForm(prev => ({ ...prev, image: e.target.value }));
                                  }}
                                  placeholder="https://images.unsplash.com/..."
                                  className="w-full pl-7 pr-3 py-1.5 rounded border border-brand-border text-[10px] focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                                />
                                <Link className="w-3 h-3 text-brand-text-sub/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              </div>
                            </div>
                          </div>

                          {/* Presets Grid */}
                          <div className="space-y-1 pt-2 border-t border-brand-border/40">
                            <span className="text-[9px] font-bold text-brand-primary tracking-wider uppercase font-mono block">
                              ★ SINKI RECOMMENDED CATEGORY PRESETS
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {PRESET_CAT_IMAGES.map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => {
                                    setCatForm(prev => ({ ...prev, image: preset.url }));
                                    triggerSuccessAlert(`카테고리 배경이 추천 이미지로 변경되었습니다.`);
                                  }}
                                  className="px-1 py-0.5 bg-brand-surface border border-brand-border hover:border-brand-primary/50 text-[9px] font-bold text-brand-text hover:text-brand-primary rounded truncate text-left transition-all"
                                  title={preset.name}
                                >
                                  {preset.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => { setShowAddCategory(false); setEditingCategoryId(null); }}
                          className="px-5 py-2.5 rounded-lg border border-brand-border text-brand-text-sub hover:bg-brand-surface text-xs font-bold transition-all cursor-pointer"
                        >
                          취소
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary-hover text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100"
                        >
                          <Save className="w-4 h-4" />
                          <span>카테고리 저장</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* --- SLIDES TAB --- */}
              {activeTab === 'slides' && (
                <div className="p-6 md:p-8 space-y-8">
                  <div>
                    <h2 className="text-lg font-bold text-brand-text">히어로 슬라이드 배너 수정</h2>
                    <p className="text-xs text-brand-text-sub">홈페이지 최상단 메인 첫 화면에 교대로 노출되는 3종의 슬라이드 문구 및 배경 이미지를 수정합니다.</p>
                  </div>

                  <div className="space-y-6">
                    {heroSlides.map((slide, idx) => (
                      <div key={slide.id} className="p-6 rounded-lg border border-brand-border bg-brand-surface/20 relative">
                        <span className="absolute top-4 right-4 text-xs font-mono font-bold text-brand-primary bg-brand-primary-light px-2.5 py-0.5 rounded-full z-10">
                          SLIDE BANNER 0{idx + 1}
                        </span>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
                          {/* Left Panel: Text Metadata */}
                          <div className="lg:col-span-7 space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-brand-text">슬라이드 헤드라인 문구</label>
                              <input
                                type="text"
                                defaultValue={slide.title}
                                onBlur={(e) => {
                                  updateHeroSlide({ ...slide, title: e.target.value });
                                  triggerSuccessAlert(`슬라이드 0${idx + 1} 헤드라인이 실시간 자동 반영되었습니다.`);
                                }}
                                className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-bold"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-brand-text">영문 뱃지 및 메인 슬로건</label>
                              <input
                                type="text"
                                defaultValue={slide.subtitle}
                                onBlur={(e) => {
                                  updateHeroSlide({ ...slide, subtitle: e.target.value });
                                  triggerSuccessAlert(`슬라이드 0${idx + 1} 슬로건이 실시간 자동 반영되었습니다.`);
                                }}
                                className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-brand-text">서브 소개 문장</label>
                              <textarea
                                rows={3}
                                defaultValue={slide.description}
                                onBlur={(e) => {
                                  updateHeroSlide({ ...slide, description: e.target.value });
                                  triggerSuccessAlert(`슬라이드 0${idx + 1} 설명문이 실시간 자동 반영되었습니다.`);
                                }}
                                className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden resize-none leading-relaxed"
                              />
                            </div>
                          </div>

                          {/* Right Panel: Hero Image Customization */}
                          <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-brand-border/60 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
                            <div className="space-y-3">
                              <label className="text-xs font-bold text-brand-text flex items-center gap-1.5">
                                <Image className="w-4 h-4 text-brand-primary" />
                                <span>슬라이드 배경 이미지</span>
                              </label>

                              {/* Preview Area */}
                              <div className="relative h-36 bg-brand-surface rounded overflow-hidden border border-brand-border flex items-center justify-center group shadow-2xs">
                                {slide.imagePath ? (
                                  <img 
                                    src={slide.imagePath} 
                                    alt={`슬라이드 0${idx + 1} 대표 이미지`}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80';
                                    }}
                                  />
                                ) : (
                                  <div className="text-center p-4">
                                    <Image className="w-7 h-7 text-brand-text-sub/40 mx-auto mb-1.5" />
                                    <span className="text-[11px] text-brand-text-sub font-bold block">등록된 배경 이미지가 없습니다</span>
                                  </div>
                                )}
                              </div>

                              {/* PC File Selector Button */}
                              <div className="flex gap-2">
                                <label 
                                  htmlFor={`hero-bg-upload-${idx}`} 
                                  className="w-full px-3 py-2 bg-brand-surface hover:bg-brand-primary-light border border-brand-border text-brand-text hover:text-brand-primary rounded text-xs font-bold transition-all duration-200 cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-3xs"
                                >
                                  <Upload className="w-3.5 h-3.5 text-brand-primary" />
                                  <span>PC에서 이미지 파일 선택</span>
                                </label>
                                <input 
                                  id={`hero-bg-upload-${idx}`}
                                  type="file" 
                                  accept="image/*" 
                                  className="hidden" 
                                  onChange={(e) => handleHeroFileChange(e, slide, idx)}
                                />
                              </div>

                              {/* Direct URL input */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-brand-text-sub">웹 이미지 URL 주소 직접 입력</label>
                                <div className="relative">
                                  <input
                                    type="text"
                                    value={slide.imagePath || ''}
                                    onChange={(e) => {
                                      updateHeroSlide({ ...slide, imagePath: e.target.value });
                                    }}
                                    placeholder="https://images.unsplash.com/..."
                                    className="w-full pl-7 pr-3 py-1.5 rounded border border-brand-border text-[10px] focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                                  />
                                  <Link className="w-3 h-3 text-brand-text-sub/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                </div>
                              </div>
                            </div>

                            {/* Presets Grid */}
                            <div className="space-y-1 pt-2 border-t border-brand-border/40">
                              <span className="text-[9px] font-bold text-brand-primary tracking-wider uppercase font-mono block">
                                ★ SINKI RECOMMENDED HERO PRESETS
                              </span>
                              <div className="grid grid-cols-3 gap-1">
                                {PRESET_IMAGES.map((preset, pIdx) => (
                                  <button
                                    key={pIdx}
                                    type="button"
                                    onClick={() => {
                                      updateHeroSlide({ ...slide, imagePath: preset.url });
                                      triggerSuccessAlert(`슬라이드 0${idx + 1} 배경이 추천 이미지로 변경되었습니다.`);
                                    }}
                                    className="px-1 py-0.5 bg-brand-surface border border-brand-border hover:border-brand-primary/50 text-[9px] font-bold text-brand-text hover:text-brand-primary rounded truncate text-left transition-all"
                                    title={preset.name}
                                  >
                                    {preset.name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- COMPANY INFO TAB --- */}
              {activeTab === 'company' && (
                <div className="p-6 md:p-8 space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-brand-text">회사 정보 & 상담용 연락처 설정</h2>
                    <p className="text-xs text-brand-text-sub">푸터 영역과 사이트 전반에 표출되는 공식 상호명, 주소, 대표자, 이메일 등의 데이터를 수정할 수 있습니다.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-brand-text">공식 상호명</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.name}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, name: e.target.value });
                          triggerSuccessAlert('상호명이 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-brand-text">대표이사명</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.ceo}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, ceo: e.target.value });
                          triggerSuccessAlert('대표이사 이름이 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-brand-text">사업자등록번호</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.businessNumber}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, businessNumber: e.target.value });
                          triggerSuccessAlert('사업자 정보가 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-brand-text">고객 상담용 대표 연락처</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.phone}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, phone: e.target.value });
                          triggerSuccessAlert('연락처가 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-brand-text">상담 문의 수신 이메일 주소</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.email}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, email: e.target.value });
                          triggerSuccessAlert('상담 이메일이 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-brand-text">공식 본사 소재지 주소</label>
                      <input
                        type="text"
                        defaultValue={companyInfo.address}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, address: e.target.value });
                          triggerSuccessAlert('본사 주소가 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-brand-text">브랜드 에세이 요약</label>
                      <textarea
                        rows={3}
                        defaultValue={companyInfo.about}
                        onBlur={(e) => {
                          updateCompanyInfo({ ...companyInfo, about: e.target.value });
                          triggerSuccessAlert('에세이 내용이 업데이트되었습니다.');
                        }}
                        className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-brand-border/60 my-6 pt-6">
                    <h2 className="text-sm font-bold text-brand-text flex items-center gap-2">
                      <Layout className="w-5 h-5 text-brand-primary" />
                      <span>메인 홈 화면 About 스토리 관리</span>
                    </h2>
                    <p className="text-[11px] text-brand-text-sub">홈페이지 메인 화면의 ABOUT SINKI 영역에 표출될 헤드라인, 본문 문구 및 대표 스토리 이미지를 관리할 수 있습니다.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Left side: text fields */}
                    <div className="md:col-span-7 space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">About 헤드라인 문구 (Title)</label>
                        <input
                          type="text"
                          defaultValue={companyInfo.aboutTitle || '“아이디어가 오래 기억되는 굿즈가 되도록”'}
                          onBlur={(e) => {
                            updateCompanyInfo({ ...companyInfo, aboutTitle: e.target.value });
                            triggerSuccessAlert('About 헤드라인이 업데이트되었습니다.');
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-medium"
                          placeholder="예: “아이디어가 오래 기억되는 굿즈가 되도록”"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">About 상세 소개 본문 (Description)</label>
                        <textarea
                          rows={6}
                          defaultValue={companyInfo.aboutDescription || ''}
                          onBlur={(e) => {
                            updateCompanyInfo({ ...companyInfo, aboutDescription: e.target.value });
                            triggerSuccessAlert('About 본문 내용이 업데이트되었습니다.');
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden leading-relaxed resize-none"
                          placeholder="About 구역에 보일 상세 브랜딩 에세이 본문 내용을 입력하세요. (줄바꿈 지원)"
                        />
                      </div>
                    </div>

                    {/* Right side: image field */}
                    <div className="md:col-span-5 space-y-4 border-t md:border-t-0 md:border-l border-brand-border/60 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-brand-text flex items-center gap-1.5">
                          <Image className="w-4 h-4 text-brand-primary" />
                          <span>대표 소개 스토리 포토</span>
                        </label>

                        {/* Preview Area */}
                        <div className="relative h-40 bg-brand-surface rounded overflow-hidden border border-brand-border flex items-center justify-center group shadow-2xs">
                          {companyInfo.aboutImage ? (
                            <>
                              <img 
                                src={companyInfo.aboutImage} 
                                alt="About 대표 이미지"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80';
                                }}
                              />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateCompanyInfo({ ...companyInfo, aboutImage: '' });
                                    triggerSuccessAlert('소개 이미지가 제거되었습니다.');
                                  }}
                                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shadow-md"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>이미지 제거</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-4">
                              <Image className="w-7 h-7 text-brand-text-sub/40 mx-auto mb-1.5" />
                              <span className="text-[11px] text-brand-text-sub font-bold block">등록된 대표 소개 이미지가 없습니다</span>
                              <span className="text-[10px] text-brand-text-sub/50 mt-1 block">PC 파일 또는 아래 프리셋 이미지를 로드하세요</span>
                            </div>
                          )}
                        </div>

                        {/* PC File Selector Button */}
                        <div className="flex gap-2">
                          <label 
                            htmlFor="about-img-upload" 
                            className="w-full px-3 py-2 bg-brand-surface hover:bg-brand-primary-light border border-brand-border text-brand-text hover:text-brand-primary rounded text-xs font-bold transition-all duration-200 cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-3xs"
                          >
                            <Upload className="w-3.5 h-3.5 text-brand-primary" />
                            <span>PC에서 이미지 파일 선택</span>
                          </label>
                          <input 
                            id="about-img-upload"
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handleAboutFileChange}
                          />
                        </div>

                        {/* Direct URL input */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-brand-text-sub">웹 이미지 URL 주소 직접 입력</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={companyInfo.aboutImage || ''}
                              onChange={(e) => {
                                updateCompanyInfo({ ...companyInfo, aboutImage: e.target.value });
                              }}
                              placeholder="https://images.unsplash.com/..."
                              className="w-full pl-7 pr-3 py-1.5 rounded border border-brand-border text-[10px] focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                            />
                            <Link className="w-3 h-3 text-brand-text-sub/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>
                      </div>

                      {/* Presets Grid */}
                      <div className="space-y-1 pt-2 border-t border-brand-border/40">
                        <span className="text-[9px] font-bold text-brand-primary tracking-wider uppercase font-mono block">
                          ★ RECOMMENDED ABOUT STORY PRESETS
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          {PRESET_CAT_IMAGES.map((preset, pIdx) => (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => {
                                updateCompanyInfo({ ...companyInfo, aboutImage: preset.url });
                                triggerSuccessAlert(`대표 이미지가 추천 이미지로 변경되었습니다.`);
                              }}
                              className="px-1 py-0.5 bg-brand-surface border border-brand-border hover:border-brand-primary/50 text-[9px] font-bold text-brand-text hover:text-brand-primary rounded truncate text-left transition-all"
                              title={preset.name}
                            >
                              {preset.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3 mt-4">
                    <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-brand-primary-dark">실시간 자동 저장 안내</h4>
                      <p className="text-[11px] text-brand-text-sub mt-0.5">입력란 포커스를 해제하거나 다른 영역을 클릭할 때마다 수정된 내용이 시스템 데이터베이스(Local Storage)에 실시간으로 즉시 동기화됩니다.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sync' && (
                <div className="p-6 md:p-8 space-y-8">
                  <div>
                    <h2 className="text-lg font-bold text-brand-text flex items-center gap-2">
                      <Upload className="w-5 h-5 text-brand-primary" />
                      <span>데이터 백업 & 배포 영구 동기화</span>
                    </h2>
                    <p className="text-xs text-brand-text-sub mt-1 leading-relaxed">
                      Cloud Run 컨테이너 환경의 특성상 수정한 임시 데이터가 유실되는 현상을 영구적으로 방지하고, 모든 방문자에게 항상 수정한 이미지가 노출되도록 동기화하는 도구입니다.
                    </p>
                  </div>

                  {/* Warning/Guide Card */}
                  <div className="p-5 bg-amber-50 border border-amber-200 rounded-lg flex gap-4">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-1.5 text-xs">
                      <h4 className="font-bold text-amber-800">⚠️ 왜 재배포하면 이미지가 사라졌나요?</h4>
                      <p className="text-brand-text-sub leading-relaxed">
                        클라우드 배포 서버(Cloud Run)는 컨테이너를 재배포하거나 가동 중지 상태에서 깨어날 때, 서버 디스크가 최초의 깨끗한 빌드 파일 상태로 리셋되는 특성(Ephemeral Storage)이 있습니다.
                      </p>
                      <p className="text-brand-text-sub leading-relaxed font-semibold">
                        따라서 방문자와 관리자 모두에게 영구적으로 보이기 위해서는, 현재 브라우저에 저장된 설정 데이터를 <strong>소스 코드 안으로 영구 귀속(Bake)</strong>시켜야 합니다. 아래의 단계를 따라해 보세요!
                      </p>
                    </div>
                  </div>

                  {/* Step 1: Export Card */}
                  <div className="border border-brand-border rounded-lg bg-brand-surface/40 p-6 space-y-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-[10px] font-bold font-mono">
                      1단계: 현재 브라우저 설정 백업 (Export)
                    </span>
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-brand-text">현재 수정한 모든 사이트 데이터 백업하기</h3>
                      <p className="text-xs text-brand-text-sub leading-relaxed">
                        수정한 이미지, 포트폴리오 글, 카테고리 등 모든 데이터를 통째로 복사합니다. 이 텍스트를 복사하여 <strong>Gemini 개발 에이전트 채팅창에 그대로 전달해 주시면</strong>, 저희가 소스 코드에 영구히 고정하여 다시 재배포해도 살아있도록 빌드해 드립니다!
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <textarea
                        readOnly
                        rows={6}
                        value={JSON.stringify({
                          portfolioItems,
                          categoryItems,
                          heroSlides,
                          companyInfo
                        }, null, 2)}
                        className="w-full p-3 bg-white border border-brand-border rounded text-[10px] font-mono leading-relaxed resize-none focus:outline-hidden select-all"
                      />
                      <button
                        onClick={() => {
                          const dataStr = JSON.stringify({
                            portfolioItems,
                            categoryItems,
                            heroSlides,
                            companyInfo
                          }, null, 2);
                          navigator.clipboard.writeText(dataStr);
                          triggerSuccessAlert('사이트 백업 데이터가 클립보드에 복사되었습니다! Gemini 채팅에 붙여넣어 주세요.');
                        }}
                        className="w-full sm:w-auto px-5 py-2.5 bg-brand-primary text-white hover:bg-brand-primary-hover rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        <span>백업 데이터 복사하기 (클릭)</span>
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Import Card */}
                  <div className="border border-brand-border rounded-lg bg-white p-6 space-y-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-text text-white text-[10px] font-bold font-mono">
                      2단계: 데이터 가져오기 및 개발 적용 (Import)
                    </span>
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-brand-text">다른 기기/수정본에서 데이터 불러오기</h3>
                      <p className="text-xs text-brand-text-sub leading-relaxed">
                        다른 브라우저나 이전 백업에서 복사한 JSON 텍스트가 있으시다면, 여기에 붙여넣어 이 개발 환경에 강제로 덮어쓸 수 있습니다. 여기에 가져온 데이터는 <strong>개발 서버의 소스 코드 파일에도 실시간으로 영구 저장</strong>되므로 매우 유용합니다.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <textarea
                        id="import-data-textarea"
                        rows={4}
                        placeholder="여기에 백업한 JSON 데이터를 붙여넣으세요..."
                        className="w-full p-3 bg-brand-surface border border-brand-border rounded text-[10px] font-mono leading-relaxed resize-none focus:outline-hidden"
                      />
                      <button
                        onClick={async () => {
                          const textEl = document.getElementById('import-data-textarea') as HTMLTextAreaElement;
                          if (!textEl || !textEl.value.trim()) {
                            alert('가져올 JSON 데이터를 입력해 주세요.');
                            return;
                          }
                          try {
                            const parsed = JSON.parse(textEl.value);
                            if (parsed) {
                              // Verify format
                              if (parsed.portfolioItems) {
                                localStorage.setItem('sinki_portfolio', JSON.stringify(parsed.portfolioItems));
                              }
                              if (parsed.categoryItems) {
                                localStorage.setItem('sinki_categories', JSON.stringify(parsed.categoryItems));
                              }
                              if (parsed.heroSlides) {
                                localStorage.setItem('sinki_slides', JSON.stringify(parsed.heroSlides));
                              }
                              if (parsed.companyInfo) {
                                localStorage.setItem('sinki_company_info', JSON.stringify(parsed.companyInfo));
                              }
                              
                              // POST to backend file customData.json
                              const res = await fetch('/api/site-data', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(parsed)
                              });

                              if (res.ok) {
                                triggerSuccessAlert('설정 데이터를 성공적으로 불러왔으며 개발 파일에 영구 저장했습니다! 페이지를 새로고침합니다.');
                                setTimeout(() => window.location.reload(), 1500);
                              } else {
                                triggerSuccessAlert('브라우저에는 적용했으나 개발 파일 저장에 실패했습니다.');
                              }
                            }
                          } catch (err) {
                            alert('JSON 데이터 형식이 올바르지 않습니다. 다시 확인해 주세요.');
                          }
                        }}
                        className="w-full sm:w-auto px-5 py-2.5 bg-brand-text text-white hover:bg-brand-text/90 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Save className="w-4 h-4" />
                        <span>가져와서 영구 적용하기</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
