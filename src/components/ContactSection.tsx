import React, { useState, useRef } from 'react';
import SectionTitle from './SectionTitle';
import { Send, Upload, Check, AlertCircle, FileText, X } from 'lucide-react';

interface ContactSectionProps {
  id?: string;
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
  isPage?: boolean;
}

interface FormState {
  managerName: string;
  companyName: string;
  email: string;
  phone: string;
  message: string;
  goodsType: string;
  quantity: string;
  deliveryDate: string;
  budget: string;
  agreeToPrivacy: boolean;
}

interface FormErrors {
  managerName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  message?: string;
  agreeToPrivacy?: string;
}

export default function ContactSection({ id, isOpen = false, setIsOpen, isPage = false }: ContactSectionProps) {
  // [추후 API / Google Forms / Apps Script 등과의 연동을 위한 endpoint 설정 주해]
  const API_ENDPOINT = 'https://api.sinki-goods.com/v1/inquiry'; // 실제 연동 시 이곳을 수정하세요.

  const [form, setForm] = useState<FormState>({
    managerName: '',
    companyName: '',
    email: '',
    phone: '',
    message: '',
    goodsType: '',
    quantity: '',
    deliveryDate: '',
    budget: '',
    agreeToPrivacy: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 스크롤 및 토글 핸들러
  const handleToggle = () => {
    if (isPage) return;
    const nextState = !isOpen;
    if (setIsOpen) {
      setIsOpen(nextState);
    }
    if (nextState) {
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  // 입력 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm((prev) => ({ ...prev, [name]: checked }));
      if (name === 'agreeToPrivacy' && checked) {
        setErrors((prev) => ({ ...prev, agreeToPrivacy: undefined }));
      }
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
      if (errors[name as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    }
  };

  // 파일 추가 공통 로직
  const handleAddFiles = (files: FileList | null) => {
    if (!files) return;
    const filesArray = Array.from(files);
    setAttachedFiles((prev) => [...prev, ...filesArray]);
  };

  // 파일 클릭 업로드
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleAddFiles(e.target.files);
  };

  // 파일 드래그앤드롭 이벤트 제어
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  // 파일 제거
  const removeFile = (idx: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  // 이메일 정규식 검사
  const validateEmail = (email: string) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  // 폼 검증
  const validateForm = (): boolean => {
    const tempErrors: FormErrors = {};
    let isValid = true;

    if (!form.managerName.trim()) {
      tempErrors.managerName = '담당자명을 입력해 주세요.';
      isValid = false;
    }
    if (!form.companyName.trim()) {
      tempErrors.companyName = '회사 또는 브랜드명을 입력해 주세요.';
      isValid = false;
    }
    if (!form.email.trim()) {
      tempErrors.email = '이메일 주소를 입력해 주세요.';
      isValid = false;
    } else if (!validateEmail(form.email)) {
      tempErrors.email = '올바른 이메일 형식이 아닙니다. (예: user@example.com)';
      isValid = false;
    }
    if (!form.phone.trim()) {
      tempErrors.phone = '연락처를 입력해 주세요.';
      isValid = false;
    }
    if (!form.message.trim()) {
      tempErrors.message = '문의 내용을 상세히 작성해 주세요.';
      isValid = false;
    }
    if (!form.agreeToPrivacy) {
      tempErrors.agreeToPrivacy = '개인정보 수집 및 이용에 동의해야 제작 문의가 가능합니다.';
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  // 제출 서브밋 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // 에러가 있다면 첫 에러 지점으로 자동 스크롤
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.getElementsByName(firstErrorField)[0];
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const formData = new FormData();
      formData.append('담당자명', form.managerName);
      formData.append('회사 또는 브랜드명', form.companyName);
      formData.append('email', form.email); // Formspree reply-to 자동 인식을 위해 영어 필드 유지
      formData.append('이메일 주소', form.email);
      formData.append('연락처', form.phone);
      formData.append('문의 및 기획 상세내용', form.message);
      formData.append('제작 희망 품목', form.goodsType || '미선택');
      formData.append('예상 제작 수량', form.quantity || '미입력');
      formData.append('희망 납기일', form.deliveryDate || '미입력');
      formData.append('예상 가용 예산', form.budget || '미선택');
      
      attachedFiles.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await fetch('https://formspree.io/f/xojgqjnl', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('서버 전송 중 오류가 발생했습니다. Formspree 설정을 확인하거나 잠시 후 다시 시도해 주세요.');
      }

      setSubmitSuccess(true);
      
      // 폼 비우기
      setForm({
        managerName: '',
        companyName: '',
        email: '',
        phone: '',
        message: '',
        goodsType: '',
        quantity: '',
        deliveryDate: '',
        budget: '',
        agreeToPrivacy: false,
      });
      setAttachedFiles([]);
    } catch (err: any) {
      console.error('문의 전송 실패:', err);
      setSubmitError(err.message || '전송 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id={id} ref={containerRef} className="scroll-mt-24">
      
      {/* 1. 페이지 타이틀 배너 (isPage일 때만 노출) */}
      {isPage && (
        <div className="bg-brand-surface border-y border-brand-border py-16 md:py-20 mb-12 animate-fade-in-up">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <span className="text-xs md:text-sm font-semibold tracking-widest text-brand-primary uppercase mb-3 block">
              GET IN TOUCH
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-brand-text tracking-tight mb-4">
              제작 및 제휴 문의
            </h1>
            <p className="text-sm sm:text-base text-brand-text-sub max-w-2xl leading-relaxed font-medium">
              신기유통의 전문 PM들이 기획, 디자인부터 금형, 자수, 생산, 안전인증 및 납품까지 정직하고 정교하게 설계해 드립니다.
            </p>
          </div>
        </div>
      )}

      {/* 2. 상단 블루 강조 CTA 영역 (일반 섹션 형태일 때만 노출) */}
      {!isPage && (
        <section className="py-20 md:py-28 bg-gradient-to-br from-[#F4F7FF] via-brand-primary-light to-[#E4EDFF] text-brand-primary-dark border-t border-brand-border">
          <div className="max-w-7xl mx-auto px-6 md:px-8 text-center">
            <span className="text-xs md:text-sm font-extrabold tracking-widest uppercase text-brand-primary mb-3 block">
              WORK WITH US
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111A35] leading-tight max-w-2xl mx-auto mb-4">
              새로운 굿즈 프로젝트를 준비하고 계신가요?
            </h2>
            <p className="text-sm sm:text-base text-brand-text-sub font-medium max-w-xl mx-auto mb-8 leading-relaxed">
              제품 아이디어부터 디자인, 제작과 납품까지 신기유통과 함께 구체적인 방향을 만들어 보세요.
            </p>
            <button
              onClick={handleToggle}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-brand-primary text-white text-sm md:text-base font-bold tracking-wide hover:bg-brand-primary-hover shadow-lg shadow-blue-200 hover:shadow-xl hover:scale-103 active:scale-98 transition-all duration-300 cursor-pointer"
            >
              <span>{isOpen ? 'CLOSE CONTACT' : 'CONTACT US'}</span>
              <Send className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </section>
      )}

      {/* 3. 실제 문의 폼 입력 영역 - accordion 방식으로 부드럽게 펼쳐짐 (isPage일 때는 항상 펼쳐짐) */}
      <div 
        className={isPage ? "bg-white" : `transition-all duration-700 ease-in-out overflow-hidden ${
          isOpen 
            ? 'max-h-[3000px] opacity-100 border-b border-brand-border' 
            : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <section className="py-24 md:py-32 bg-white">
          <div className="max-w-4xl mx-auto px-6 md:px-8">
            
            <SectionTitle
              engTitle="INQUIRY FORM"
              korTitle="신속하고 안전한 B2B 견적 문의"
              description="전체 공정 견적 및 제품 상담 요청을 접수해 주시면, 분야별 기획 생산 전담 매니저가 내용을 검토하여 영업일 기준 24시간 내에 빠르게 연락드리겠습니다."
            />

          {/* 성공 완료 메시지 (연한 블루 배경 + 진한 블루 텍스트) */}
          {submitSuccess ? (
            <div className="p-8 md:p-10 rounded-sm bg-brand-surface-blue border border-brand-primary/20 text-center animate-fade-in-up">
              <div className="w-16 h-16 bg-brand-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md shadow-brand-primary/10">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h3 className="text-lg md:text-2xl font-extrabold text-[#111A35] tracking-tight mb-2">
                문의가 정상적으로 접수되었습니다.
              </h3>
              <p className="text-sm text-brand-primary-dark font-medium leading-relaxed max-w-md mx-auto mb-6">
                기재해 주신 연락처와 이메일로 전담 비즈니스 상담 실장이 내용 검토 후 최대한 신속히 피드백을 전달해 드리겠습니다.
              </p>
              <button
                onClick={() => setSubmitSuccess(false)}
                className="px-5 py-2.5 rounded-full bg-white border border-brand-primary text-brand-primary hover:bg-brand-primary-light text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer"
              >
                추가 문의 작성하기
              </button>
            </div>
          ) : (
            /* 실제 입력 양식 폼 */
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-8 md:space-y-10">
              
              {/* 카테고리 구분선 */}
              <div className="border-b border-brand-border pb-2">
                <span className="text-xs font-black text-brand-primary tracking-widest font-mono">
                  01. CLIENT INFORMATION (필수 입력)
                </span>
              </div>

              {/* 필수 항목 그리드 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 담당자명 */}
                <div className="flex flex-col">
                  <label htmlFor="managerName" className="text-sm font-bold text-brand-text mb-2 flex items-center gap-1">
                    <span>담당자명</span>
                    <span className="text-brand-primary">*</span>
                  </label>
                  <input
                    type="text"
                    id="managerName"
                    name="managerName"
                    value={form.managerName}
                    onChange={handleChange}
                    placeholder="성함 및 직함을 기재해 주세요."
                    className={`w-full px-4 py-3 rounded-sm border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light ${
                      errors.managerName ? 'border-red-500 ring-2 ring-red-50' : 'border-brand-border'
                    }`}
                  />
                  {errors.managerName && (
                    <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.managerName}
                    </span>
                  )}
                </div>

                {/* 회사 또는 브랜드명 */}
                <div className="flex flex-col">
                  <label htmlFor="companyName" className="text-sm font-bold text-brand-text mb-2 flex items-center gap-1">
                    <span>회사 또는 브랜드명</span>
                    <span className="text-brand-primary">*</span>
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    placeholder="정식 소속 회사명 또는 브랜드명을 적어주세요."
                    className={`w-full px-4 py-3 rounded-sm border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light ${
                      errors.companyName ? 'border-red-500 ring-2 ring-red-50' : 'border-brand-border'
                    }`}
                  />
                  {errors.companyName && (
                    <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.companyName}
                    </span>
                  )}
                </div>

                {/* 이메일 */}
                <div className="flex flex-col">
                  <label htmlFor="email" className="text-sm font-bold text-brand-text mb-2 flex items-center gap-1">
                    <span>이메일 주소</span>
                    <span className="text-brand-primary">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="상담 내용을 회신받으실 이메일 주소"
                    className={`w-full px-4 py-3 rounded-sm border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light ${
                      errors.email ? 'border-red-500 ring-2 ring-red-50' : 'border-brand-border'
                    }`}
                  />
                  {errors.email && (
                    <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.email}
                    </span>
                  )}
                </div>

                {/* 연락처 */}
                <div className="flex flex-col">
                  <label htmlFor="phone" className="text-sm font-bold text-brand-text mb-2 flex items-center gap-1">
                    <span>연락처</span>
                    <span className="text-brand-primary">*</span>
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="상담을 진행할 유선 번호 (휴대폰 등)"
                    className={`w-full px-4 py-3 rounded-sm border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light ${
                      errors.phone ? 'border-red-500 ring-2 ring-red-50' : 'border-brand-border'
                    }`}
                  />
                  {errors.phone && (
                    <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.phone}
                    </span>
                  )}
                </div>

              </div>

              {/* 문의 내용 (필수) */}
              <div className="flex flex-col">
                <label htmlFor="message" className="text-sm font-bold text-brand-text mb-2 flex items-center gap-1">
                  <span>문의 및 기획 상세 내용</span>
                  <span className="text-brand-primary">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="원하시는 제품 사양, 크기, 자수 여부, 캐릭터 콘셉트 등 기획하고 계신 굿즈 프로젝트의 구체적인 세부 요구사항을 자세하게 기재해 주실수록 완성도 높고 현실적인 맞춤 기획 설계가 가능합니다."
                  className={`w-full px-4 py-3 rounded-sm border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light leading-relaxed ${
                    errors.message ? 'border-red-500 ring-2 ring-red-50' : 'border-brand-border'
                  }`}
                />
                {errors.message && (
                  <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.message}
                  </span>
                )}
              </div>

              {/* 카테고리 구분선 */}
              <div className="border-b border-brand-border pb-2 pt-4">
                <span className="text-xs font-black text-brand-primary tracking-widest font-mono">
                  02. PROJECT DETAILS (선택 사항)
                </span>
              </div>

              {/* 선택 항목 그리드 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 제작 희망 품목 */}
                <div className="flex flex-col">
                  <label htmlFor="goodsType" className="text-sm font-bold text-brand-text mb-2">
                    제작 희망 품목
                  </label>
                  <select
                    id="goodsType"
                    name="goodsType"
                    value={form.goodsType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-sm border border-brand-border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light"
                  >
                    <option value="">품목을 선택해 주세요.</option>
                    <option value="plush">봉제 인형 & 키링 (Plush & Keyring)</option>
                    <option value="acrylic">아크릴 & 메탈 굿즈 (Acrylic & Metal)</option>
                    <option value="package">패키지 & 식품 패키지 (Package Design)</option>
                    <option value="jewelry">주얼리 & 패션 소품 (Jewelry & Accessories)</option>
                    <option value="apparel">의류 & 패브릭 (Apparel & Fabric)</option>
                    <option value="space">매장 & VMD 공간 연출 (Store & Display)</option>
                    <option value="etc">기타 가든 라이프스타일 굿즈</option>
                  </select>
                </div>

                {/* 예상 제작 수량 */}
                <div className="flex flex-col">
                  <label htmlFor="quantity" className="text-sm font-bold text-brand-text mb-2">
                    예상 제작 수량
                  </label>
                  <input
                    type="text"
                    id="quantity"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="예: 500개, 1,000개"
                    className="w-full px-4 py-3 rounded-sm border border-brand-border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light"
                  />
                </div>

                {/* 희망 납기일 */}
                <div className="flex flex-col">
                  <label htmlFor="deliveryDate" className="text-sm font-bold text-brand-text mb-2">
                    희망 납기일
                  </label>
                  <input
                    type="date"
                    id="deliveryDate"
                    name="deliveryDate"
                    value={form.deliveryDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-sm border border-brand-border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light"
                  />
                </div>

                {/* 예상 프로젝트 예산 */}
                <div className="flex flex-col">
                  <label htmlFor="budget" className="text-sm font-bold text-brand-text mb-2">
                    예상 가용 예산
                  </label>
                  <input
                    type="text"
                    id="budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder="예: 500만 원, 협의 가능"
                    className="w-full px-4 py-3 rounded-sm border border-brand-border text-sm transition-all duration-200 bg-brand-surface/30 text-brand-text focus:bg-white focus:outline-hidden focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light"
                  />
                </div>

              </div>

              {/* 참고 파일 첨부 (드래그 앤 드롭 및 클릭 수동 업로드 결합) */}
              <div className="flex flex-col">
                <span className="text-sm font-bold text-brand-text mb-2">
                  참고 파일 첨부
                </span>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-sm p-8 flex flex-col items-center justify-center text-center transition-all duration-300 ${
                    isDragActive
                      ? 'border-brand-primary bg-brand-surface-blue/50'
                      : 'border-brand-border hover:border-brand-primary/40 bg-brand-surface/10'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  <div className="w-12 h-12 rounded-sm bg-brand-surface flex items-center justify-center border border-brand-border text-brand-primary/80 mb-3 group-hover:scale-105 transition-all">
                    <Upload className="w-5 h-5" />
                  </div>

                  <p className="text-sm font-semibold text-brand-text mb-1">
                    원하는 참고 시안 이미지를 드래그하여 놓거나 클릭하여 선택해 주세요.
                  </p>
                  <p className="text-xs text-brand-text-sub">
                    PDF, PNG, JPG, ZIP (개당 최대 50MB 이내 첨부 지원)
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 px-4 py-2 rounded-sm bg-white border border-brand-border text-xs font-bold text-brand-text-sub hover:text-brand-primary hover:border-brand-primary-light shadow-3xs cursor-pointer"
                  >
                    파일 찾아보기
                  </button>
                </div>

                {/* 첨부된 파일 목록 */}
                {attachedFiles.length > 0 && (
                  <div className="mt-4 space-y-2 bg-brand-surface p-4 rounded-sm border border-brand-border">
                    <p className="text-xs font-bold text-brand-text mb-2">첨부 파일 목록 ({attachedFiles.length}개)</p>
                    {attachedFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white px-3 py-2.5 rounded-sm border border-brand-border text-xs">
                        <div className="flex items-center gap-2 text-brand-text font-medium truncate">
                          <FileText className="w-4 h-4 text-brand-primary/80 shrink-0" />
                          <span className="truncate">{file.name}</span>
                          <span className="text-brand-text-sub text-[10px]">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="text-brand-text-sub/40 hover:text-red-500 p-1 rounded-sm cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 개인정보 처리방침 동의 */}
              <div className="flex flex-col">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="agreeToPrivacy"
                    name="agreeToPrivacy"
                    checked={form.agreeToPrivacy}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-brand-border text-brand-primary focus:ring-brand-primary-light mt-0.5 cursor-pointer"
                  />
                  <label htmlFor="agreeToPrivacy" className="text-xs sm:text-sm text-brand-text-sub leading-normal cursor-pointer">
                    <strong className="text-brand-text font-bold">개인정보 수집 및 이용 동의 (필수)</strong><br />
                    상기 기재된 상담 정보 및 담당자 연락 정보 등은 신기유통 SINKI의 신속한 B2B 견적 및 포트폴리오 상담 대응의 목적을 위해서만 수집·이용되며, 관계 법령에 규정된 보존 기간 동안 파기 없이 안전하게 관리됨에 전적으로 서명합니다.
                  </label>
                </div>
                {errors.agreeToPrivacy && (
                  <span className="text-xs text-red-500 font-semibold mt-1.5 flex items-center gap-1 pl-6">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.agreeToPrivacy}
                  </span>
                )}
              </div>

              {/* 전송 실패 에러 메시지 노출 */}
              {submitError && (
                <div className="p-4 rounded bg-red-50 border border-red-200 text-red-600 text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* 폼 전송 액션 버튼 */}
              <div className="pt-4 text-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-12 py-4.5 rounded-full bg-brand-primary text-white text-base font-bold tracking-wide hover:bg-brand-primary-hover shadow-lg shadow-blue-200 hover:shadow-xl disabled:bg-brand-primary/50 disabled:scale-100 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>상담 신청서 검증 중...</span>
                    </>
                  ) : (
                    <>
                      <span>프로젝트 제작 문의 완료하기</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
      </section>
      </div>
    </div>
  );
}
