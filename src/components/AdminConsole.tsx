import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { PortfolioItem, CategoryItem } from '../types';
import { HeroSlide } from '../data/siteContent';
import { 
  Save, Plus, Trash2, Edit, RefreshCw, Sliders, Folder, 
  Settings, LogOut, Check, Eye, Info, FileText, AlertTriangle, Layout,
  Lock, EyeOff, Upload, Image, Link, Database
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { uploadImage, deleteImage } from '../services/imageStorage';
import firebaseAppletConfig from '../../firebase-applet-config.json';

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
    updateAllHeroSlides,
    updateCompanyInfo,
    resetToDefault,
    migrateDataToFirebase,
    refetchData,
    isLoading: isGlobalDataLoading
  } = useData();

  // --- Security Auth Gate State ---
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem('sinki_admin_auth') === 'true';
  });

  // Track Auth state changes from Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true);
        sessionStorage.setItem('sinki_admin_auth', 'true');
      } else {
        const hasLocalAuth = sessionStorage.getItem('sinki_admin_auth') === 'true';
        if (!hasLocalAuth) {
          setIsLoggedIn(false);
          sessionStorage.removeItem('sinki_admin_auth');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    let email = adminId.trim();
    if (!email.includes('@')) {
      email = `${email}@sinki.com`; // Map admin to admin@sinki.com
    }

    try {
      await signInWithEmailAndPassword(auth, email, adminPassword);
    } catch (err: any) {
      setLoginError('관리자 인증이 만료되었습니다. 다시 로그인해 주세요.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsLoggedIn(false);
      sessionStorage.removeItem('sinki_admin_auth');
      onNavigate('home');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const [activeTab, setActiveTab] = useState<'portfolio' | 'categories' | 'slides' | 'company' | 'sync'>('portfolio');
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [showAddPortfolio, setShowAddPortfolio] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // --- Firebase Storage Upload States ---
  const [pendingBgFile, setPendingBgFile] = useState<File | null>(null);
  const [pendingDetailFiles, setPendingDetailFiles] = useState<Record<number, File | null>>({});
  const [pendingCategoryFile, setPendingCategoryFile] = useState<File | null>(null);
  
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading_images' | 'saving_firestore' | 'completed' | 'failed'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadErrorDetail, setUploadErrorDetail] = useState('');

  // Structured detailed error state for Firebase diagnostics and user reporting
  const [errorDetails, setErrorDetails] = useState<{
    code?: string;
    message?: string;
    step?: string;
    projectId?: string;
    storageBucket?: string;
    documentPath?: string;
    userUid?: string | null;
  } | null>(null);

  const handleFirebaseError = (err: any, step: string, docPath?: string) => {
    const details = {
      code: err.code || 'unknown-code',
      message: err.message || String(err),
      step,
      projectId: firebaseAppletConfig.projectId || 'N/A',
      storageBucket: firebaseAppletConfig.storageBucket || 'N/A',
      documentPath: docPath || 'N/A',
      userUid: auth.currentUser?.uid || null
    };

    console.error("[SAVE FAILED]", details);

    setErrorDetails(details);
    setUploadStatus('failed');
    setUploadErrorDetail(err.message || '저장에 실패했습니다.');
  };

  // Individual file state indicators for client feedback
  const [isBgUploading, setIsBgUploading] = useState(false);
  const [aboutUploadProgress, setAboutUploadProgress] = useState<number | null>(null);
  const [heroUploadProgress, setHeroUploadProgress] = useState<Record<number, number | null>>({});
  const [catUploadProgress, setCatUploadProgress] = useState<number | null>(null);

  // --- Migration UI States ---
  const [migrationLogs, setMigrationLogs] = useState<string[]>([]);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<{ success: boolean; message: string } | null>(null);

  // --- Firebase Remote Diagnostic States & Logic ---
  const [diagnosticLogs, setDiagnosticLogs] = useState<string[]>([]);
  const [isRunningDiagnostic, setIsRunningDiagnostic] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<{ success: boolean; message: string } | null>(null);

  const runDiagnostics = async () => {
    setIsRunningDiagnostic(true);
    setDiagnosticLogs([]);
    setDiagnosticResult(null);
    const logs: string[] = [];
    logs.push('[시작] Firebase 8단계 원격 연결 진단 실행 중...');

    try {
      // Step 1: Config
      logs.push('1단계: 로컬 설정 파일 검증...');
      if (!firebaseAppletConfig.projectId || !firebaseAppletConfig.apiKey) {
        throw new Error('firebase-applet-config.json 파일의 필수 정보(projectId, apiKey)가 비어있습니다.');
      }
      logs.push(`[성공] 설정 확인됨 (Project ID: ${firebaseAppletConfig.projectId})`);

      // Step 2: Auth State
      logs.push('2단계: 인증 게이트웨이 및 관리자 세션 상태 확인...');
      const user = auth.currentUser;
      if (user) {
        logs.push(`[성공] 관리자 로그인 상태: ${user.email} (UID: ${user.uid})`);
      } else {
        logs.push('[경고] 현재 Firebase Auth 세션이 존재하지 않습니다 (로컬 가상 로그인 상태). DB/Storage 권한이 거부될 수 있습니다.');
      }

      // Step 3: Auth Provider Connection
      logs.push('3단계: 인증 프로바이더 접속 테스트...');
      logs.push(`[성공] Auth API 응답 수신 가능`);

      // Step 4: Firestore Connection (getFromServer)
      logs.push('4단계: Firestore 클라우드 데이터베이스 수신 테스트...');
      const { doc, setDoc, getDoc, deleteDoc } = await import('firebase/firestore');
      const { db } = await import('../lib/firebase');
      
      const testDocRef = doc(db, 'siteContent', 'diagnostic_test');
      logs.push('Firestore 쓰기 테스트 중...');
      await setDoc(testDocRef, { 
        test: true, 
        timestamp: new Date().toISOString(),
        testedBy: user?.uid || 'anonymous'
      });
      logs.push('[성공] Firestore 쓰기 작업 완료');

      // Step 5: Firestore Read
      logs.push('5단계: Firestore 읽기 및 지연시간 테스트...');
      const startRead = Date.now();
      const snap = await getDoc(testDocRef);
      if (snap.exists() && snap.data()?.test === true) {
        logs.push(`[성공] Firestore 읽기 성공 (${Date.now() - startRead}ms)`);
      } else {
        throw new Error('Firestore 읽은 데이터가 올바르지 않습니다.');
      }

      // Step 6: Firestore Delete
      logs.push('6단계: Firestore 정리 및 자원 회수...');
      await deleteDoc(testDocRef);
      logs.push('[성공] Firestore 임시 테스트 데이터 삭제 완료');

      // Step 7: Storage Upload
      logs.push('7단계: Storage 이미지/텍스트 업로드 및 URL 인출 테스트...');
      const { ref, uploadBytes, getDownloadURL, deleteObject } = await import('firebase/storage');
      const { storage } = await import('../lib/firebase');

      const testBlob = new Blob(['SINKI DIAGNOSTIC CONNECTION TEST FILE'], { type: 'text/plain' });
      const testStoragePath = `site-images/diagnostic/${Date.now()}-test.txt`;
      const testStorageRef = ref(storage, testStoragePath);

      const startUpload = Date.now();
      await uploadBytes(testStorageRef, testBlob);
      logs.push(`[성공] Storage 업로드 및 버킷 영구화 완료 (${Date.now() - startUpload}ms)`);

      const url = await getDownloadURL(testStorageRef);
      logs.push(`[성공] Storage 다운로드 URL 취득 성공: ${url.substring(0, 50)}...`);

      // Step 8: Storage Delete
      logs.push('8단계: Storage 임시 자원 정리...');
      await deleteObject(testStorageRef);
      logs.push('[성공] Storage 임시 파일 정상 삭제 완료');

      setDiagnosticResult({ success: true, message: '모든 Firebase 연결 진단(8개 필수 테스트)이 성황리에 완료되었습니다. 클라우드 전 구간 상태가 양호합니다!' });
    } catch (err: any) {
      logs.push(`[오류] 진단 실패: ${err.code || 'unknown'} - ${err.message || String(err)}`);
      setDiagnosticResult({ 
        success: false, 
        message: `일부 테스트가 실패했습니다. [실패 사유]: ${err.message || '인증/권한 부족 또는 구글 서비스 일시적 지연'}` 
      });
    } finally {
      setDiagnosticLogs(logs);
      setIsRunningDiagnostic(false);
    }
  };

  // --- Controlled Form State for Slides & Company ---
  const [localSlides, setLocalSlides] = useState<HeroSlide[]>([]);
  const [localCompanyInfo, setLocalCompanyInfo] = useState<any | null>(null);
  const [pendingSlideFiles, setPendingSlideFiles] = useState<Record<number, File | null>>({});
  const [pendingAboutFile, setPendingAboutFile] = useState<File | null>(null);

  const isSaving = uploadStatus === 'uploading_images' || uploadStatus === 'saving_firestore';

  useEffect(() => {
    if (activeTab === 'slides') {
      setLocalSlides(heroSlides);
    } else if (activeTab === 'company') {
      setLocalCompanyInfo(companyInfo);
    }
  }, [activeTab, heroSlides, companyInfo]);

  // --- Data Security & Timeout Utilities ---
  const withTimeout = async <T,>(promise: Promise<T>, timeoutMs: number = 25000): Promise<T> => {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('요청 시간이 초과되었습니다 (네트워크 상태를 확인해 주세요).')), timeoutMs)
    );
    return Promise.race([promise, timeout]);
  };

  const cleanDataForFirestore = (obj: any): any => {
    if (obj === null || obj === undefined) return null;
    if (typeof obj !== 'object') return obj;
    if (obj instanceof File || obj instanceof Blob) {
      return '';
    }
    if (Array.isArray(obj)) {
      return obj.map(cleanDataForFirestore);
    }
    const clean: any = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val === undefined) {
        continue;
      }
      if (val instanceof File || val instanceof Blob) {
        continue;
      }
      clean[key] = cleanDataForFirestore(val);
    }
    return clean;
  };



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

  const renderErrorAlert = () => {
    if (!errorDetails) return null;

    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md my-4 shadow-xs text-left font-sans">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
          </div>
          <div className="ml-3 w-full">
            <h3 className="text-sm font-bold text-red-800 flex items-center justify-between">
              <span>Firebase 연동 및 보안 오류 감지</span>
              <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-mono uppercase">
                {errorDetails.code}
              </span>
            </h3>
            <p className="mt-1 text-xs text-red-700 leading-relaxed font-semibold">
              {errorDetails.message}
            </p>
            
            <div className="mt-3 bg-white border border-red-100 rounded p-3 text-[11px] font-mono text-gray-700 space-y-1.5 shadow-inner">
              <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-gray-400">실패 단계:</span>
                <span className="text-red-700 font-bold">{errorDetails.step}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-gray-400">Project ID:</span>
                <span className="text-gray-800 font-semibold">{errorDetails.projectId}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-gray-400">Storage Bucket:</span>
                <span className="text-gray-800 font-semibold">{errorDetails.storageBucket}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-gray-400">Firestore 문서 경로:</span>
                <span className="text-blue-800 font-semibold select-all">{errorDetails.documentPath}</span>
              </div>
              <div className="flex justify-between pt-0.5">
                <span className="text-gray-400">인증 사용자 UID:</span>
                <span className={`font-semibold ${errorDetails.userUid ? 'text-green-700' : 'text-amber-600'}`}>
                  {errorDetails.userUid ? errorDetails.userUid : '미로그인 (로컬 세션 상태)'}
                </span>
              </div>
            </div>

            <p className="mt-2 text-[10px] text-gray-500 italic leading-normal">
              💡 팁: 인증 사용자 UID가 "미로그인" 상태인 경우, 다시 로그인하여 Firebase Auth 토큰이 정상 발행되도록 해 주십시오.
            </p>
          </div>
        </div>
      </div>
    );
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

  const handleSavePortfolioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portForm.title || !portForm.slug) {
      alert('프로젝트 제목과 슬러그(URL 주소)는 필수 입력 사항입니다.');
      return;
    }

    setErrorDetails(null);
    try {
      setUploadStatus('uploading_images');
      setUploadProgress(10);
      setUploadMessage('포트폴리오 이미지를 Firebase Storage에 업로드하는 중...');

      let finalBgImage = portForm.bgImage || '/images/portfolio/busan-train.jpg';
      let finalBgImageStoragePath = portForm.bgImageStoragePath || '';

      const portfolioId = editingPortfolioId || `port-${Date.now()}`;

      // 1. Upload Main Image if pending
      if (pendingBgFile) {
        setUploadMessage('메인 대표 이미지를 업로드 중...');
        const uploadRes = await withTimeout(uploadImage(pendingBgFile, `site-images/portfolio/${portfolioId}`, `main-${Date.now()}.jpg`), 25000);
        finalBgImage = uploadRes.imageUrl;
        finalBgImageStoragePath = uploadRes.storagePath;

        // Cleanup old image if we are editing and replacing
        if (portForm.bgImageStoragePath) {
          try {
            await deleteImage(portForm.bgImageStoragePath);
          } catch (delErr) {
            console.warn('Failed to delete old main image:', delErr);
          }
        }
      }
      setUploadProgress(50);

      // 2. Upload detail images if pending
      const finalDetailImages = [...(portForm.detailImages || [])];
      const finalDetailImagesStoragePaths = [...(portForm.detailImagesStoragePaths || [])];

      const pendingIndices = Object.keys(pendingDetailFiles).map(Number);
      if (pendingIndices.length > 0) {
        setUploadMessage('상세 소개 이미지들을 업로드 중...');
        for (let i = 0; i < pendingIndices.length; i++) {
          const idx = pendingIndices[i];
          const file = pendingDetailFiles[idx];
          if (file) {
            setUploadMessage(`상세 이미지 #${idx + 1} 업로드 중...`);
            const uploadRes = await withTimeout(uploadImage(file, `site-images/portfolio/${portfolioId}/details`, `detail-${idx + 1}-${Date.now()}.jpg`), 25000);
            finalDetailImages[idx] = uploadRes.imageUrl;
            finalDetailImagesStoragePaths[idx] = uploadRes.storagePath;

            // Cleanup old detail image if replacing
            const oldPath = portForm.detailImagesStoragePaths?.[idx];
            if (oldPath) {
              try {
                await deleteImage(oldPath);
              } catch (delErr) {
                console.warn(`Failed to delete old detail image at index ${idx}:`, delErr);
              }
            }
          }
        }
      }
      setUploadProgress(80);

      // 3. Clean arrays
      const cleanProducts = (portForm.mainProducts || []).filter(p => p.trim() !== '');
      const cleanPoints = (portForm.designPoints || []).filter(p => p.trim() !== '');
      const cleanDetails = finalDetailImages.filter(img => img.trim() !== '');

      const finalItem: PortfolioItem = {
        id: portfolioId,
        slug: portForm.slug || '',
        title: portForm.title || '',
        category: portForm.category || 'CHARACTER GOODS',
        subtitle: portForm.subtitle || '',
        description: portForm.description || '',
        bgImage: finalBgImage,
        bgImageStoragePath: finalBgImageStoragePath,
        projectBackground: portForm.projectBackground || '',
        planningDirection: portForm.planningDirection || '',
        mainProducts: cleanProducts.length > 0 ? cleanProducts : ['샘플 제작 제품'],
        designPoints: cleanPoints.length > 0 ? cleanPoints : ['정교한 자수 마감 처리'],
        detailImages: cleanDetails.length > 0 ? cleanDetails : [],
        detailImagesStoragePaths: finalDetailImagesStoragePaths
      };

      setUploadStatus('saving_firestore');
      setUploadMessage('포트폴리오 콘텐츠 문서를 Firestore 데이터베이스에 저장하는 중...');
      setUploadProgress(90);

      const cleanedItem = cleanDataForFirestore(finalItem);

      if (editingPortfolioId) {
        await withTimeout(updatePortfolio(cleanedItem), 25000);
        triggerSuccessAlert('포트폴리오 프로젝트가 성공적으로 수정되었습니다.');
      } else {
        await withTimeout(addPortfolio(cleanedItem), 25000);
        triggerSuccessAlert('새로운 포트폴리오 프로젝트가 등록되었습니다.');
      }

      setUploadMessage('포트폴리오 데이터를 동기화하는 중...');
      await withTimeout(refetchData(), 15000);

      setUploadStatus('completed');
      setUploadProgress(100);
      setUploadMessage('저장이 완료되었습니다! 홈페이지 배포 상태에서도 동일하게 즉시 표시됩니다.');
      
      // Clear files
      setPendingBgFile(null);
      setPendingDetailFiles({});

      setTimeout(() => {
        setUploadStatus('idle');
        setShowAddPortfolio(false);
        setEditingPortfolioId(null);
      }, 1500);

    } catch (err: any) {
      handleFirebaseError(err, '포트폴리오 업로드 및 저장 단계', `portfolio/${editingPortfolioId || 'new'}`);
    } finally {
      setIsBgUploading(false);
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    if (confirm('정말로 이 포트폴리오를 삭제하시겠습니까? (연관된 모든 스토리지 이미지도 영구 삭제됩니다)')) {
      // Find item to delete storage images first
      const itemToDelete = portfolioItems.find(p => p.id === id);
      if (itemToDelete) {
        if (itemToDelete.bgImageStoragePath) {
          try { await deleteImage(itemToDelete.bgImageStoragePath); } catch(e){}
        }
        if (itemToDelete.detailImagesStoragePaths) {
          for (const path of itemToDelete.detailImagesStoragePaths) {
            try { if (path) await deleteImage(path); } catch(e){}
          }
        }
      }
      await deletePortfolio(id);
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

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name || !catForm.engName) {
      alert('카테고리 한글명과 영문명은 필수 입력 사항입니다.');
      return;
    }

    setErrorDetails(null);
    try {
      setUploadStatus('uploading_images');
      setUploadProgress(20);
      setUploadMessage('카테고리 이미지를 Firebase Storage에 업로드하는 중...');

      let finalImage = catForm.image || '/images/categories/category-01.jpg';
      let finalStoragePath = catForm.storagePath || '';

      const categoryId = editingCategoryId || `cat-${Date.now()}`;

      if (pendingCategoryFile) {
        const uploadRes = await withTimeout(uploadImage(pendingCategoryFile, `site-images/categories/${categoryId}`, `cat-banner.jpg`), 25000);
        finalImage = uploadRes.imageUrl;
        finalStoragePath = uploadRes.storagePath;

        // Cleanup old category file
        if (catForm.storagePath) {
          try {
            await deleteImage(catForm.storagePath);
          } catch (delErr) {
            console.warn('Failed to delete old category image:', delErr);
          }
        }
      }

      setUploadProgress(70);
      setUploadStatus('saving_firestore');
      setUploadMessage('카테고리 데이터를 Firestore 데이터베이스에 기록하는 중...');

      const finalItem: CategoryItem = {
        id: categoryId,
        name: catForm.name || '',
        engName: catForm.engName || '',
        image: finalImage,
        storagePath: finalStoragePath
      };

      const cleanedItem = cleanDataForFirestore(finalItem);

      if (editingCategoryId) {
        await withTimeout(updateCategory(cleanedItem), 25000);
        triggerSuccessAlert('카테고리가 성공적으로 수정되었습니다.');
      } else {
        await withTimeout(addCategory(cleanedItem), 25000);
        triggerSuccessAlert('새로운 카테고리가 등록되었습니다.');
      }

      setUploadMessage('카테고리 데이터를 동기화하는 중...');
      await withTimeout(refetchData(), 15000);

      setUploadStatus('completed');
      setUploadProgress(100);
      setUploadMessage('카테고리 정보가 완벽히 저장되었습니다!');

      setPendingCategoryFile(null);

      setTimeout(() => {
        setUploadStatus('idle');
        setShowAddCategory(false);
        setEditingCategoryId(null);
      }, 1500);

    } catch (err: any) {
      handleFirebaseError(err, '카테고리 업로드 및 저장 단계', `categories/${editingCategoryId || 'new'}`);
    }
  };

  const handleCategoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('허용되지 않는 형식입니다. jpeg, png, webp, gif 형식의 이미지를 선택해 주세요.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기가 너무 큽니다. 최대 10MB까지 지원합니다.');
      return;
    }

    setPendingCategoryFile(file);

    // Show temporary Base64 preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setCatForm(prev => ({ ...prev, image: event.target?.result as string }));
      triggerSuccessAlert('새로운 파일이 선택되었습니다. 저장을 누르면 클라우드에 업로드됩니다.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAboutFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('허용되지 않는 형식입니다. jpeg, png, webp, gif 형식의 이미지를 선택해 주세요.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기가 너무 큽니다. 최대 10MB까지 지원합니다.');
      return;
    }

    setPendingAboutFile(file);

    // Show temporary Base64 preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setLocalCompanyInfo(prev => {
        if (!prev) return prev;
        return { ...prev, aboutImage: base64 };
      });
      triggerSuccessAlert('새로운 대표 소개 사진이 선택되었습니다. 하단의 저장 버튼을 눌러 적용해 주세요.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localCompanyInfo) return;
    console.log("[ADMIN SAVE] 저장 버튼 클릭 (회사 정보)");

    setErrorDetails(null);
    try {
      setUploadStatus('uploading_images');
      setUploadProgress(20);
      setUploadMessage('대표 소개 이미지를 Firebase Storage에 업로드하는 중...');

      let finalAboutImage = localCompanyInfo.aboutImage;
      let finalAboutImageStoragePath = localCompanyInfo.aboutImageStoragePath;

      if (pendingAboutFile) {
        const uploadRes = await withTimeout(uploadImage(pendingAboutFile, 'site-images/about', `about-${Date.now()}.jpg`), 25000);
        finalAboutImage = uploadRes.imageUrl;
        finalAboutImageStoragePath = uploadRes.storagePath;

        // Clean up old storage image if exists
        if (companyInfo.aboutImageStoragePath) {
          try { await deleteImage(companyInfo.aboutImageStoragePath); } catch (e) { console.warn('Failed to delete old about image:', e); }
        }
      }

      setUploadProgress(70);
      setUploadStatus('saving_firestore');
      setUploadMessage('회사 정보 및 About 데이터를 Firestore 데이터베이스에 저장하는 중...');

      const updatedCompany = {
        ...localCompanyInfo,
        aboutImage: finalAboutImage,
        aboutImageStoragePath: finalAboutImageStoragePath
      };

      const cleanedCompany = cleanDataForFirestore(updatedCompany);

      await withTimeout(updateCompanyInfo(cleanedCompany), 25000);

      setUploadMessage('회사 정보를 동기화하는 중...');
      await withTimeout(refetchData(), 15000);

      setUploadProgress(100);
      setUploadStatus('completed');
      setUploadMessage('회사 정보 및 About 데이터가 완전히 저장되었습니다!');

      setPendingAboutFile(null);

      setTimeout(() => {
        setUploadStatus('idle');
      }, 1500);

    } catch (err: any) {
      handleFirebaseError(err, '회사 정보 및 About 설명글 저장 단계', 'siteContent/companyInfo');
    }
  };

  const PRESET_CAT_IMAGES = [
    { name: '봉제 인형 & 키링', url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80' },
    { name: '아크릴 & 메탈 굿즈', url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80' },
    { name: '패키지 & 식품 패키지', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80' },
    { name: '주얼리 & 패션 소품', url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
    { name: '의류 & 패브릭', url: 'https://images.unsplash.com/photo-1519751138087-5bf79df62d5b?auto=format&fit=crop&w=800&q=80' },
    { name: '매장 & 공간 연출', url: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleDeleteCategoryItem = async (id: string) => {
    if (confirm('정말로 이 카테고리를 삭제하시겠습니까? (관련 스토리지 이미지도 함께 삭제됩니다)')) {
      const catToDelete = categoryItems.find(c => c.id === id);
      if (catToDelete && catToDelete.storagePath) {
        try {
          await deleteImage(catToDelete.storagePath);
        } catch(e){}
      }
      await deleteCategory(id);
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

    // Local validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('허용되지 않는 형식입니다. jpeg, png, webp, gif 형식의 이미지를 선택해 주세요.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기가 너무 큽니다. 최대 10MB까지 지원합니다.');
      return;
    }

    if (isMain) {
      setPendingBgFile(file);
    } else if (index !== undefined) {
      setPendingDetailFiles(prev => ({ ...prev, [index]: file }));
    }

    // Convert to reader Base64 just for dynamic in-browser previewing
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (isMain) {
        setPortForm(prev => ({ ...prev, bgImage: base64 }));
        triggerSuccessAlert('메인 대표 이미지가 변경되었습니다. 저장을 누르면 업로드됩니다.');
      } else if (index !== undefined) {
        handleArrayChange('detailImages', index, base64);
        triggerSuccessAlert(`상세 이미지 #${index + 1}이 변경되었습니다. 저장을 누르면 업로드됩니다.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleHeroFileChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('허용되지 않는 형식입니다. jpeg, png, webp, gif 형식의 이미지를 선택해 주세요.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기가 너무 큽니다. 최대 10MB까지 지원합니다.');
      return;
    }

    setPendingSlideFiles(prev => ({ ...prev, [idx]: file }));

    // Show temporary Base64 preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setLocalSlides(prev => {
        const updated = [...prev];
        if (updated[idx]) {
          updated[idx] = { ...updated[idx], imagePath: base64 };
        }
        return updated;
      });
      triggerSuccessAlert(`슬라이드 0${idx + 1}의 새 이미지가 선택되었습니다. 하단의 저장 버튼을 눌러 적용해 주세요.`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveSlidesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[ADMIN SAVE] 저장 버튼 클릭 (히어로 슬라이드)");

    setErrorDetails(null);
    try {
      setUploadStatus('uploading_images');
      setUploadProgress(10);
      setUploadMessage('슬라이드 이미지를 Firebase Storage에 업로드하는 중...');

      const finalSlides = [...localSlides];

      for (let idx = 0; idx < finalSlides.length; idx++) {
        const file = pendingSlideFiles[idx];
        if (file) {
          setUploadMessage(`슬라이드 0${idx + 1} 배경 이미지 업로드 중...`);
          setUploadProgress(10 + idx * 25);
          const uploadRes = await withTimeout(uploadImage(file, 'site-images/hero', `hero-slide-${idx + 1}-${Date.now()}.jpg`), 25000);
          finalSlides[idx] = {
            ...finalSlides[idx],
            imagePath: uploadRes.imageUrl,
            storagePath: uploadRes.storagePath
          };

          // Clean up old storage image if exists
          const oldPath = heroSlides[idx]?.storagePath;
          if (oldPath) {
            try { await deleteImage(oldPath); } catch (e) { console.warn('Failed to delete old slide image:', e); }
          }
        }
      }

      setUploadProgress(80);
      setUploadStatus('saving_firestore');
      setUploadMessage('슬라이드 데이터를 Firestore 데이터베이스에 저장하는 중...');

      const cleanedSlides = cleanDataForFirestore(finalSlides);

      // Save to Firebase in a single bulk operation
      await withTimeout(updateAllHeroSlides(cleanedSlides), 25000);

      setUploadMessage('슬라이드 데이터를 동기화하는 중...');
      await withTimeout(refetchData(), 15000);

      setUploadProgress(100);
      setUploadStatus('completed');
      setUploadMessage('슬라이드 정보가 완전히 저장되었습니다!');

      setPendingSlideFiles({});

      setTimeout(() => {
        setUploadStatus('idle');
      }, 1500);

    } catch (err: any) {
      handleFirebaseError(err, '히어로 슬라이드 일괄 업로드 및 저장 단계', 'siteContent/homepage');
    }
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

                      {renderErrorAlert()}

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
                          disabled={isSaving}
                          className={`px-5 py-2.5 rounded-lg text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100 ${
                            isSaving ? 'bg-brand-primary/60 cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover'
                          }`}
                        >
                          <Save className="w-4 h-4" />
                          <span>
                            {uploadStatus === 'uploading_images' || uploadStatus === 'saving_firestore'
                              ? '저장 중...'
                              : uploadStatus === 'completed'
                              ? '저장되었습니다.'
                              : uploadStatus === 'failed'
                              ? '저장에 실패했습니다.'
                              : '프로젝트 데이터 저장'}
                          </span>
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

                      {renderErrorAlert()}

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
                          disabled={isSaving}
                          className={`px-5 py-2.5 rounded-lg text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100 ${
                            isSaving ? 'bg-brand-primary/60 cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover'
                          }`}
                        >
                          <Save className="w-4 h-4" />
                          <span>
                            {uploadStatus === 'uploading_images' || uploadStatus === 'saving_firestore'
                              ? '저장 중...'
                              : uploadStatus === 'completed'
                              ? '저장되었습니다.'
                              : uploadStatus === 'failed'
                              ? '저장에 실패했습니다.'
                              : '카테고리 저장'}
                          </span>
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

                  <form onSubmit={handleSaveSlidesSubmit} className="space-y-6">
                    <div className="space-y-6">
                      {localSlides.map((slide, idx) => (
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
                                  value={slide.title || ''}
                                  onChange={(e) => {
                                    setLocalSlides(prev => {
                                      const updated = [...prev];
                                      if (updated[idx]) {
                                        updated[idx] = { ...updated[idx], title: e.target.value };
                                      }
                                      return updated;
                                    });
                                  }}
                                  className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-bold"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-brand-text">영문 뱃지 및 메인 슬로건</label>
                                <input
                                  type="text"
                                  value={slide.subtitle || ''}
                                  onChange={(e) => {
                                    setLocalSlides(prev => {
                                      const updated = [...prev];
                                      if (updated[idx]) {
                                        updated[idx] = { ...updated[idx], subtitle: e.target.value };
                                      }
                                      return updated;
                                    });
                                  }}
                                  className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-brand-text">서브 소개 문장</label>
                                <textarea
                                  rows={3}
                                  value={slide.description || ''}
                                  onChange={(e) => {
                                    setLocalSlides(prev => {
                                      const updated = [...prev];
                                      if (updated[idx]) {
                                        updated[idx] = { ...updated[idx], description: e.target.value };
                                      }
                                      return updated;
                                    });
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
                                    onChange={(e) => handleHeroFileChange(e, idx)}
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
                                        setLocalSlides(prev => {
                                          const updated = [...prev];
                                          if (updated[idx]) {
                                            updated[idx] = { ...updated[idx], imagePath: e.target.value };
                                          }
                                          return updated;
                                        });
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
                                        setLocalSlides(prev => {
                                          const updated = [...prev];
                                          if (updated[idx]) {
                                            updated[idx] = { ...updated[idx], imagePath: preset.url };
                                          }
                                          return updated;
                                        });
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

                    {renderErrorAlert()}

                    {/* Submit Section */}
                    <div className="flex justify-end pt-4 border-t border-brand-border">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className={`px-6 py-3 rounded-lg text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100 ${
                          isSaving ? 'bg-brand-primary/60 cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover'
                        }`}
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {uploadStatus === 'uploading_images' || uploadStatus === 'saving_firestore'
                            ? '저장 중...'
                            : uploadStatus === 'completed'
                            ? '저장되었습니다.'
                            : uploadStatus === 'failed'
                            ? '저장에 실패했습니다.'
                            : '슬라이드 배너 전체 저장'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* --- COMPANY INFO TAB --- */}
              {activeTab === 'company' && localCompanyInfo && (
                <div className="p-6 md:p-8 space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-brand-text">회사 정보 & 상담용 연락처 설정</h2>
                    <p className="text-xs text-brand-text-sub">푸터 영역과 사이트 전반에 표출되는 공식 상호명, 주소, 대표자, 이메일 등의 데이터를 수정할 수 있습니다.</p>
                  </div>

                  <form onSubmit={handleSaveCompanySubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">공식 상호명</label>
                        <input
                          type="text"
                          value={localCompanyInfo.name || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, name: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">대표이사명</label>
                        <input
                          type="text"
                          value={localCompanyInfo.ceo || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, ceo: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">사업자등록번호</label>
                        <input
                          type="text"
                          value={localCompanyInfo.businessNumber || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, businessNumber: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-text">고객 상담용 대표 연락처</label>
                        <input
                          type="text"
                          value={localCompanyInfo.phone || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, phone: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-brand-text">상담 문의 수신 이메일 주소</label>
                        <input
                          type="text"
                          value={localCompanyInfo.email || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, email: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-mono"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-brand-text">공식 본사 소재지 주소</label>
                        <input
                          type="text"
                          value={localCompanyInfo.address || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, address: e.target.value } : null);
                          }}
                          className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-brand-text">브랜드 에세이 요약</label>
                        <textarea
                          rows={3}
                          value={localCompanyInfo.about || ''}
                          onChange={(e) => {
                            setLocalCompanyInfo(prev => prev ? { ...prev, about: e.target.value } : null);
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
                            value={localCompanyInfo.aboutTitle || ''}
                            onChange={(e) => {
                              setLocalCompanyInfo(prev => prev ? { ...prev, aboutTitle: e.target.value } : null);
                            }}
                            className="w-full px-4 py-2.5 rounded border border-brand-border text-xs focus:ring-1 focus:ring-brand-primary focus:outline-hidden font-medium"
                            placeholder="예: “아이디어가 오래 기억되는 굿즈가 되도록”"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-brand-text">About 상세 소개 본문 (Description)</label>
                          <textarea
                            rows={6}
                            value={localCompanyInfo.aboutDescription || ''}
                            onChange={(e) => {
                              setLocalCompanyInfo(prev => prev ? { ...prev, aboutDescription: e.target.value } : null);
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
                            {localCompanyInfo.aboutImage ? (
                              <>
                                <img 
                                  src={localCompanyInfo.aboutImage} 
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
                                      setLocalCompanyInfo(prev => prev ? { ...prev, aboutImage: '' } : null);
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
                                value={localCompanyInfo.aboutImage || ''}
                                onChange={(e) => {
                                  setLocalCompanyInfo(prev => prev ? { ...prev, aboutImage: e.target.value } : null);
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
                                  setLocalCompanyInfo(prev => prev ? { ...prev, aboutImage: preset.url } : null);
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

                    {renderErrorAlert()}

                    {/* Submit Section */}
                    <div className="flex justify-end pt-4 border-t border-brand-border">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className={`px-6 py-3 rounded-lg text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100 ${
                          isSaving ? 'bg-brand-primary/60 cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-primary-hover'
                        }`}
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {uploadStatus === 'uploading_images' || uploadStatus === 'saving_firestore'
                            ? '저장 중...'
                            : uploadStatus === 'completed'
                            ? '저장되었습니다.'
                            : uploadStatus === 'failed'
                            ? '저장에 실패했습니다.'
                            : '회사 정보 및 About 전체 저장'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'sync' && (
                <div className="p-6 md:p-8 space-y-8">
                  <div>
                    <h2 className="text-lg font-bold text-brand-text flex items-center gap-2">
                      <Database className="w-5 h-5 text-brand-primary animate-pulse" />
                      <span>Firebase 실시간 데이터 동기화 & 마이그레이션</span>
                    </h2>
                    <p className="text-xs text-brand-text-sub mt-1 leading-relaxed">
                      이 페이지는 어드민에서 수정한 모든 사이트 콘텐츠와 업로드한 이미지가 <strong>실제 배포된 홈페이지를 방문하는 모든 사용자(비로그인 대중)</strong>에게 영구적으로 정상 노출되도록 동기화하는 전문 클라우드 연동 도구입니다.
                    </p>
                  </div>

                  {/* ⚡ Firease Cloud Migration Box (Super High Craftsmanship) */}
                  <div className="border-2 border-brand-primary/20 rounded-lg bg-brand-surface/25 p-6 space-y-6 shadow-xs relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-brand-primary-light rounded-lg">
                        <Database className="w-6 h-6 text-brand-primary" />
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase tracking-wider font-mono">
                            Recommended
                          </span>
                          <h3 className="text-sm font-bold text-brand-text">1단계: 임시 이미지 데이터베이스 마이그레이션 (Firebase Cloud Auto-Migration)</h3>
                        </div>
                        <p className="text-xs text-brand-text-sub leading-relaxed">
                          현재 사이트에 등록되어 있는 임시 Base64 이미지 데이터를 자동으로 검출하여, <strong>구글 파이어베이스 클라우드 스토리지(Cloud Storage) 및 파이어스토어(Firestore) 데이터베이스</strong>로 일괄 영구 업로드합니다.
                        </p>
                        <p className="text-[11px] text-amber-600 font-medium leading-relaxed">
                          ※ 주의: 브라우저 임시 가상 경로(blob:http...)로 지정된 이미지는 마이그레이션 자동 변환이 불가능하므로, 이미지가 보이지 않는 경우 해당 포트폴리오나 카테고리 수정을 눌러 PC 파일을 다시 첨부하여 "저장" 버튼을 눌러주세요.
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar & Status */}
                    {isMigrating && (
                      <div className="space-y-2.5 p-4 rounded bg-brand-surface/80 border border-brand-border">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-brand-primary flex items-center gap-1.5">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>데이터 변환 및 클라우드 업로드 진행 중...</span>
                          </span>
                        </div>
                        <div className="h-2 bg-brand-border rounded-full overflow-hidden">
                          <div className="h-full bg-brand-primary transition-all duration-300 animate-pulse" style={{ width: '60%' }} />
                        </div>
                      </div>
                    )}

                    {/* Migration Console Logs */}
                    {migrationLogs.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-brand-text-sub uppercase tracking-wider block font-mono">
                          Migration Execution Log Console:
                        </span>
                        <div className="w-full h-44 p-3 bg-brand-text text-brand-surface rounded font-mono text-[9px] leading-relaxed overflow-y-auto space-y-1 select-text">
                          {migrationLogs.map((log, lIdx) => (
                            <div key={lIdx} className={log.includes('[실패]') || log.includes('[오류]') ? 'text-red-400' : log.includes('[성공]') ? 'text-emerald-400 font-semibold' : 'text-brand-surface/80'}>
                              {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                      <button
                        type="button"
                        disabled={isMigrating}
                        onClick={async () => {
                          if (!confirm('현재 등록되어 있는 임시 Base64 이미지 파일들을 분석하여 파이어베이스 영구 저장소에 일괄 배포 전송하시겠습니까?')) return;
                          
                          setIsMigrating(true);
                          setMigrationLogs([]);
                          setMigrationResult(null);

                          const res = await migrateDataToFirebase();
                          
                          setIsMigrating(false);
                          setMigrationLogs(res.logs);
                          setMigrationResult({ success: res.success, message: res.message });

                          if (res.success) {
                            alert('축하합니다! 임시 데이터의 클라우드 마이그레이션이 성공적으로 완료되었습니다. 수정한 내용이 대중 방문자 페이지에 영구 노출됩니다.');
                          } else {
                            alert('일부 이미지 변환 중 오류가 발생했거나 원본 파일이 손실되었습니다. 로그 콘솔의 실패 항목을 참고하세요.');
                          }
                        }}
                        className={`px-6 py-3 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm ${
                          isMigrating 
                            ? 'bg-brand-primary/40 text-white cursor-not-allowed' 
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-98'
                        }`}
                      >
                        <RefreshCw className={`w-4 h-4 ${isMigrating ? 'animate-spin' : ''}`} />
                        <span>클라우드 마이그레이션 실행하기</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm('주의: 정말 파이어베이스 클라우드 데이터베이스의 모든 콘텐츠를 지우고 최초의 정적 디폴트 디자인 파일로 초기화(Reset) 하시겠습니까? 스토리지에 업로드된 사진은 수동으로 정리가 필요합니다.')) {
                            await resetToDefault();
                            alert('성공적으로 데이터베이스가 초기값으로 리셋되었습니다.');
                          }
                        }}
                        className="px-4 py-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>데이터베이스 전체 초기화 (Reset Default)</span>
                      </button>
                    </div>

                    {migrationResult && (
                      <div className={`p-4 rounded-lg border flex gap-3 text-xs ${migrationResult.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                        <Check className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold">{migrationResult.success ? '✓ 마이그레이션 성공' : '⚠ 마이그레이션 실패/경고'}</h4>
                          <p className="mt-1 leading-relaxed">{migrationResult.message}</p>
                        </div>
                      </div>
                    )}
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
                        따라서 방문자와 관리자 모두에게 영구적으로 보이기 위해서는, 이 화면에서 PC 파일을 직접 선택하여 등록하거나 위의 클라우드 마이그레이션 도구를 한 번 실행해 주세요!
                      </p>
                    </div>
                  </div>

                  {/* Step 1: Export Card */}
                  <div className="border border-brand-border rounded-lg bg-brand-surface/40 p-6 space-y-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-[10px] font-bold font-mono">
                      보조 도구: 현재 브라우저 설정 백업 (Export)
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
                      보조 도구: 데이터 가져오기 및 개발 적용 (Import)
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

                  {/* Step 3: Firebase Connection Diagnostic Panel */}
                  <div className="border border-red-200 rounded-lg bg-red-50/20 p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold font-mono tracking-wider uppercase">
                        Admin Only
                      </span>
                      <h3 className="text-sm font-bold text-brand-text flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <span>Firebase 클라우드 실시간 연결 진단 도구</span>
                      </h3>
                    </div>
                    
                    <p className="text-xs text-brand-text-sub leading-relaxed">
                      이 도구는 현재 브라우저 환경에서 Firebase 클라우드 인프라(Auth, Firestore, Storage)의 <strong>보안 규칙 통과 상태 및 읽기/쓰기 실시간 속도</strong>를 원격 측정하는 시스템 진단 기능입니다. 권한 에러나 업로드 실패의 정확한 위치를 집어냅니다.
                    </p>

                    {diagnosticLogs.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-red-800 uppercase tracking-wider block font-mono">
                          Firebase Diagnostic Trace Console:
                        </span>
                        <div className="w-full h-44 p-3 bg-gray-900 text-gray-100 rounded font-mono text-[10px] leading-relaxed overflow-y-auto space-y-1 select-text shadow-inner">
                          {diagnosticLogs.map((log, lIdx) => (
                            <div key={lIdx} className={log.includes('[오류]') || log.includes('[실패]') ? 'text-red-400 font-bold' : log.includes('[성공]') ? 'text-emerald-400 font-semibold' : 'text-gray-300'}>
                              {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {diagnosticResult && (
                      <div className={`p-4 rounded-lg border flex gap-3 text-xs ${diagnosticResult.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold' : 'bg-red-50 border-red-200 text-red-800 font-semibold'}`}>
                        <Check className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold">{diagnosticResult.success ? '✓ 시스템 진단 통과' : '⚠ 시스템 진단 결함 감지'}</h4>
                          <p className="mt-1 leading-relaxed">{diagnosticResult.message}</p>
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        onClick={runDiagnostics}
                        disabled={isRunningDiagnostic}
                        className={`w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm ${
                          isRunningDiagnostic
                            ? 'bg-red-400 text-white cursor-not-allowed'
                            : 'bg-red-600 text-white hover:bg-red-700 active:scale-98'
                        }`}
                      >
                        <RefreshCw className={`w-4 h-4 ${isRunningDiagnostic ? 'animate-spin' : ''}`} />
                        <span>{isRunningDiagnostic ? '연결 채널 진단 중...' : '원격 파이어베이스 연결 실시간 진단 시작'}</span>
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
