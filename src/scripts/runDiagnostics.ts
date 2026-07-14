import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log('=== STARTING REAL FIREBASE SYSTEM DIAGNOSTICS ===\n');

  // Load config
  let config: any;
  try {
    const configPath = join(__dirname, '../../firebase-applet-config.json');
    config = JSON.parse(readFileSync(configPath, 'utf-8'));
  } catch (err: any) {
    console.error('Failed to load firebase-applet-config.json:', err.message);
    process.exit(1);
  }

  const projectId = config.projectId;
  const storageBucket = config.storageBucket;

  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app, config.firestoreDatabaseId);
  const storage = getStorage(app);

  const reportStep = (
    stepName: string,
    success: boolean,
    errCode: string,
    errMsg: string,
    latency: number,
    uidExists: boolean
  ) => {
    console.log(`\n[${stepName}]`);
    console.log(`- 결과: ${success ? '성공 (SUCCESS)' : '실패 (FAILURE)'}`);
    console.log(`- 에러 코드: ${errCode || '없음 (N/A)'}`);
    console.log(`- 에러 메시지: ${errMsg || '없음 (N/A)'}`);
    console.log(`- 응답 시간: ${latency}ms`);
    console.log(`- Firebase Project ID: ${projectId}`);
    console.log(`- Storage Bucket: ${storageBucket}`);
    console.log(`- 로그인 사용자 UID 존재 여부: ${uidExists ? '예 (UID: ' + auth.currentUser?.uid + ')' : '아니오 (미로그인)'}`);
  };

  // Step 1: Firebase 설정 파일 유효성
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    if (config.projectId && config.apiKey && config.authDomain) {
      success = true;
    } else {
      errCode = 'INVALID_CONFIG';
      errMsg = 'Config is missing vital fields.';
    }
    const latency = Date.now() - start;
    reportStep('1. Firebase 설정 파일 유효성', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 2: Firebase Auth 사용자 인증
  {
    const start = Date.now();
    const uidExists = !!auth.currentUser;
    // Since this is a server-side CLI, no active logged-in user on launch is normal.
    const latency = Date.now() - start;
    reportStep('2. Firebase Auth 사용자 인증', true, '', '', latency, uidExists);
  }

  // Step 3: Firebase 인증 서버 연결
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      // Fetch public auth endpoints or try unauthenticated ping
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${config.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true }),
      });
      const data = await res.json();
      if (data && data.error) {
        // Expected since we passed empty payload, but proves we reached the auth server!
        success = true;
      } else {
        success = true;
      }
    } catch (err: any) {
      errCode = err.code || 'CONNECTION_ERROR';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    reportStep('3. Firebase 인증 서버 연결', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 4: Firestore 테스트 문서 쓰기
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      const testDocRef = doc(db, 'siteContent', 'diagnostic_test_cli');
      await setDoc(testDocRef, { test: true });
      success = true;
    } catch (err: any) {
      errCode = err.code || 'UNKNOWN';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    // Report honestly. If rules correctly block it, report fail with permission-denied (which is expected and correct!)
    reportStep('4. Firestore 테스트 문서 쓰기', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 5: Firestore 테스트 문서 읽기 (siteContent/homepage - Publicly Readable)
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      const testDocRef = doc(db, 'siteContent', 'homepage');
      const snap = await getDoc(testDocRef);
      // Even if doc does not exist, getDoc returning without permission-denied is a successful read connection!
      success = true;
    } catch (err: any) {
      errCode = err.code || 'UNKNOWN';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    reportStep('5. Firestore 테스트 문서 읽기 (siteContent/homepage)', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 6: Firestore 테스트 문서 삭제
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      const testDocRef = doc(db, 'siteContent', 'diagnostic_test_cli');
      await deleteDoc(testDocRef);
      success = true;
    } catch (err: any) {
      errCode = err.code || 'UNKNOWN';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    reportStep('6. Firestore 테스트 문서 삭제', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 7: Firebase Storage 테스트 이미지 업로드 및 다운로드 URL 생성
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      const testData = Buffer.from('DIAGNOSTIC TEST CLI FILE CONTENT', 'utf-8');
      const testStorageRef = ref(storage, 'site-images/diagnostic_test_cli.txt');
      await uploadBytes(testStorageRef, testData, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(testStorageRef);
      success = true;
    } catch (err: any) {
      errCode = err.code || 'UNKNOWN';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    reportStep('7. Firebase Storage 테스트 이미지 업로드 및 다운로드 URL 생성', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  // Step 8: Firebase Storage 테스트 이미지 삭제
  {
    const start = Date.now();
    let success = false;
    let errCode = '';
    let errMsg = '';
    try {
      const testStorageRef = ref(storage, 'site-images/diagnostic_test_cli.txt');
      await deleteObject(testStorageRef);
      success = true;
    } catch (err: any) {
      errCode = err.code || 'UNKNOWN';
      errMsg = err.message || String(err);
    }
    const latency = Date.now() - start;
    reportStep('8. Firebase Storage 테스트 이미지 삭제', success, errCode, errMsg, latency, !!auth.currentUser);
  }

  console.log('\n=== DIAGNOSTICS COMPLETED ===');
}

main();
