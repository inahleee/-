import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutPreview from './components/AboutPreview';
import BusinessPreview from './components/BusinessPreview';
import PortfolioPreview from './components/PortfolioPreview';
import PartnerSection from './components/PartnerSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AdminConsole from './components/AdminConsole';

// Pages
import AboutPage from './pages/AboutPage';
import BusinessPage from './pages/BusinessPage';
import PortfolioPage from './pages/PortfolioPage';
import PortfolioDetail from './pages/PortfolioDetail';

type ViewState = 
  | { type: 'home' } 
  | { type: 'about' } 
  | { type: 'business' } 
  | { type: 'portfolio' } 
  | { type: 'contact' } 
  | { type: 'admin' }
  | { type: 'detail'; slug: string };

// Helper to parse pathname to view state
const parsePathToView = (pathname: string): ViewState => {
  if (pathname === '/about') {
    return { type: 'about' };
  }
  if (pathname === '/business') {
    return { type: 'business' };
  }
  if (pathname === '/portfolio') {
    return { type: 'portfolio' };
  }
  if (pathname === '/contact') {
    return { type: 'contact' };
  }
  if (pathname === '/admin') {
    return { type: 'admin' };
  }
  const match = pathname.match(/^\/portfolio\/([^/]+)/);
  if (match) {
    return { type: 'detail', slug: match[1] };
  }
  return { type: 'home' };
};

export default function App() {
  const [view, setView] = useState<ViewState>({ type: 'home' });
  const [isContactOpen, setIsContactOpen] = useState(false);

  // Initialize view state from URL pathname & listen for browser back/forward buttons
  useEffect(() => {
    // Initial load
    const initialView = parsePathToView(window.location.pathname);
    setView(initialView);

    const handlePopState = () => {
      const poppedView = parsePathToView(window.location.pathname);
      setView(poppedView);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Path navigation helper
  const navigateTo = (path: string) => {
    window.history.pushState(null, '', path);
    const nextView = parsePathToView(path);
    setView(nextView);
    setIsContactOpen(false); // Reset contact open when changing pages
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Portfolio detail page transition
  const handlePortfolioClick = (slug: string) => {
    navigateTo(`/portfolio/${slug}`);
  };

  // Go back to the portfolio list page
  const handleBackToList = () => {
    navigateTo('/portfolio');
  };

  // Inquiry click from detail page (Redirects to dedicated contact page)
  const handleInquiryFromDetail = () => {
    navigateTo('/contact');
  };

  // Unified menu and footer navigation
  const handleNavigate = (target: string) => {
    if (target === 'home' || target === 'hero') {
      navigateTo('/');
      return;
    }
    if (target === 'about') {
      navigateTo('/about');
      return;
    }
    if (target === 'business' || target === 'process') {
      navigateTo('/business');
      return;
    }
    if (target === 'portfolio') {
      navigateTo('/portfolio');
      return;
    }
    if (target === 'contact') {
      navigateTo('/contact');
      return;
    }
    if (target === 'admin') {
      navigateTo('/admin');
      return;
    }
  };

  return (
    <div className="flex flex-col min-h-screen text-brand-text bg-white">
      {/* 1. Global Header (sticky) */}
      <Header
        currentView={view.type}
        isContactOpen={isContactOpen}
        onNavigate={handleNavigate}
      />

      {/* 2. Dynamic Router Page Area */}
      <main className="flex-1">
        {view.type === 'home' && (
          <div className="animate-fade-in">
            <HeroSection id="hero" onNavigate={handleNavigate} />
            <AboutPreview onNavigate={handleNavigate} />
            <BusinessPreview onNavigate={handleNavigate} />
            <PortfolioPreview onPortfolioClick={handlePortfolioClick} onNavigate={handleNavigate} />
            <PartnerSection />
            <ContactSection id="contact" isOpen={isContactOpen} setIsOpen={setIsContactOpen} />
          </div>
        )}

        {view.type === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {view.type === 'business' && (
          <BusinessPage onNavigate={handleNavigate} />
        )}

        {view.type === 'portfolio' && (
          <PortfolioPage onPortfolioClick={handlePortfolioClick} />
        )}

        {view.type === 'contact' && (
          <ContactSection isPage={true} />
        )}

        {view.type === 'detail' && (
          <PortfolioDetail
            slug={view.slug}
            onBack={handleBackToList}
            onNavigateDetail={handlePortfolioClick}
            onInquiryClick={handleInquiryFromDetail}
          />
        )}

        {view.type === 'admin' && (
          <AdminConsole onNavigate={handleNavigate} />
        )}
      </main>

      {/* 3. Global Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
