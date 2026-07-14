import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  deleteDoc, 
  query, 
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PortfolioItem, CategoryItem } from '../types';
import { HeroSlide } from '../data/siteContent';

// Firestore collection names
const COLLECTION_SITE_CONTENT = 'siteContent';
const COLLECTION_CATEGORIES = 'categories';
const COLLECTION_PORTFOLIO = 'portfolio';

/**
 * Fetch homepage data (including heroSlides) from Firestore siteContent/homepage
 */
export async function fetchHomepageData(): Promise<HeroSlide[] | null> {
  try {
    const docRef = doc(db, COLLECTION_SITE_CONTENT, 'homepage');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return data.heroImages || null;
    }
  } catch (err) {
    console.error('Error fetching homepage data from Firestore:', err);
  }
  return null;
}

/**
 * Save homepage data (hero slides) to Firestore siteContent/homepage
 */
export async function saveHomepageData(heroSlides: HeroSlide[]): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_SITE_CONTENT, 'homepage');
    await setDoc(docRef, { heroImages: heroSlides }, { merge: true });
  } catch (err) {
    console.error('Error saving homepage data to Firestore:', err);
    throw err;
  }
}

/**
 * Fetch company information from Firestore siteContent/companyInfo
 */
export async function fetchCompanyInfo(): Promise<any | null> {
  try {
    const docRef = doc(db, COLLECTION_SITE_CONTENT, 'companyInfo');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (err) {
    console.error('Error fetching company info from Firestore:', err);
  }
  return null;
}

/**
 * Save company information to Firestore siteContent/companyInfo
 */
export async function saveCompanyInfo(companyInfo: any): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_SITE_CONTENT, 'companyInfo');
    await setDoc(docRef, companyInfo, { merge: true });
  } catch (err) {
    console.error('Error saving company info to Firestore:', err);
    throw err;
  }
}

/**
 * Fetch all category documents from Firestore, sorted by order
 */
export async function fetchCategories(): Promise<CategoryItem[]> {
  try {
    const categoriesCol = collection(db, COLLECTION_CATEGORIES);
    const q = query(categoriesCol);
    const snapshot = await getDocs(q);
    const items: CategoryItem[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      items.push({
        id: doc.id,
        name: data.name || '',
        engName: data.engName || '',
        image: data.image || '',
        storagePath: data.storagePath || '',
        originalFileName: data.originalFileName || '',
        contentType: data.contentType || '',
        altText: data.altText || '',
        order: data.order ?? 0,
        isVisible: data.isVisible ?? true,
        updatedAt: data.updatedAt || '',
        updatedBy: data.updatedBy || ''
      } as any);
    });
    // Sort locally if Firestore order exists
    return items.sort((a, b) => (a as any).order - (b as any).order);
  } catch (err) {
    console.error('Error fetching categories from Firestore:', err);
    return [];
  }
}

/**
 * Save or update a Category document in Firestore
 */
export async function saveCategory(category: CategoryItem): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_CATEGORIES, category.id);
    await setDoc(docRef, category, { merge: true });
  } catch (err) {
    console.error(`Error saving category ${category.id} to Firestore:`, err);
    throw err;
  }
}

/**
 * Delete a Category document from Firestore
 */
export async function deleteCategoryDoc(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_CATEGORIES, id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error(`Error deleting category ${id} from Firestore:`, err);
    throw err;
  }
}

/**
 * Fetch all portfolio items from Firestore
 */
export async function fetchPortfolio(): Promise<PortfolioItem[]> {
  try {
    const portfolioCol = collection(db, COLLECTION_PORTFOLIO);
    const snapshot = await getDocs(portfolioCol);
    const items: PortfolioItem[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      items.push({
        id: doc.id,
        slug: data.slug || '',
        title: data.title || '',
        category: data.category || '',
        subtitle: data.subtitle || '',
        description: data.description || '',
        bgImage: data.bgImage || '',
        bgImageStoragePath: data.bgImageStoragePath || '',
        projectBackground: data.projectBackground || '',
        planningDirection: data.planningDirection || '',
        mainProducts: data.mainProducts || [],
        designPoints: data.designPoints || [],
        detailImages: data.detailImages || [],
        detailImagesStoragePaths: data.detailImagesStoragePaths || [],
        isVisible: data.isVisible ?? true,
        order: data.order ?? 999,
        updatedAt: data.updatedAt || '',
        updatedBy: data.updatedBy || ''
      } as any);
    });
    return items.sort((a, b) => ((a as any).order ?? 999) - ((b as any).order ?? 999));
  } catch (err) {
    console.error('Error fetching portfolio from Firestore:', err);
    return [];
  }
}

/**
 * Save or update a Portfolio Item in Firestore
 */
export async function savePortfolioItem(item: PortfolioItem): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_PORTFOLIO, item.id);
    await setDoc(docRef, item, { merge: true });
  } catch (err) {
    console.error(`Error saving portfolio item ${item.id} to Firestore:`, err);
    throw err;
  }
}

/**
 * Delete a Portfolio Item from Firestore
 */
export async function deletePortfolioItemDoc(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_PORTFOLIO, id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error(`Error deleting portfolio item ${id} from Firestore:`, err);
    throw err;
  }
}

/**
 * Real-time listener for general data changes (optional, but awesome for live sync)
 */
export function subscribeToSiteData(onUpdate: (data: {
  portfolioItems: PortfolioItem[];
  categoryItems: CategoryItem[];
  heroSlides: HeroSlide[];
  companyInfo: any;
}) => void) {
  // Let's listen to updates in real-time if desired, or we can just stick to fetch-on-demand for simpler reliability.
}
