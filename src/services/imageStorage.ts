import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, auth } from '../lib/firebase';

export interface ImageUploadResult {
  imageUrl: string;
  storagePath: string;
  originalFileName: string;
  contentType: string;
  updatedAt: string;
  updatedBy: string;
}

/**
 * Helper to convert a Base64 string to a Blob object for uploading
 */
function base64ToBlob(base64: string): { blob: Blob; contentType: string } {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  const blob = new Blob([uInt8Array], { type: contentType });
  return { blob, contentType };
}

/**
 * Uploads a File or Blob or Base64 string to Firebase Storage under a specified path
 */
export async function uploadImage(
  source: File | Blob | string,
  destinationPath: string,
  originalFileName?: string
): Promise<ImageUploadResult> {
  let fileToUpload: Blob;
  let contentType = 'image/jpeg';
  let fileName = originalFileName || 'image.jpg';

  if (typeof source === 'string') {
    // If it's a base64 string
    if (source.startsWith('data:')) {
      const { blob, contentType: parsedType } = base64ToBlob(source);
      fileToUpload = blob;
      contentType = parsedType;
      fileName = originalFileName || `uploaded-base64-${Date.now()}.${contentType.split('/')[1] || 'jpg'}`;
    } else {
      throw new Error('올바르지 않은 이미지 형식입니다 (Base64 형식이 아님).');
    }
  } else {
    // If it's a File or Blob object
    fileToUpload = source;
    contentType = source.type || 'image/jpeg';
    fileName = (source as File).name || originalFileName || `uploaded-file-${Date.now()}`;
  }

  // Validate format
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(contentType)) {
    throw new Error(`허용되지 않는 파일 형식입니다 (${contentType}). JPEG, PNG, WEBP, GIF 형식만 지원됩니다.`);
  }

  // Validate size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (fileToUpload.size > maxSize) {
    throw new Error('파일 크기가 10MB를 초과했습니다. 더 작은 이미지를 선택해 주세요.');
  }

  // Create clean unique path
  const timestamp = Date.now();
  const uuid = Math.random().toString(36).substring(2, 10);
  const cleanFileName = fileName.replace(/[^a-zA-Z0-9.]/g, '_');
  const storagePath = `${destinationPath}/${timestamp}-${uuid}-${cleanFileName}`;

  const storageRef = ref(storage, storagePath);

  // Upload file bytes
  try {
    const metadata = { contentType };
    const snapshot = await uploadBytes(storageRef, fileToUpload, metadata);

    // Fetch the permanent download URL
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return {
      imageUrl: downloadUrl,
      storagePath: storagePath,
      originalFileName: fileName,
      contentType: contentType,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.currentUser?.email || auth.currentUser?.uid || 'admin_user',
    };
  } catch (storageErr: any) {
    console.error('Firebase Storage upload failed:', storageErr);
    throw new Error(`Firebase Storage 업로드 실패: ${storageErr.message || storageErr.code || String(storageErr)}`);
  }
}

/**
 * Deletes a file from Firebase Storage
 */
export async function deleteImage(storagePath: string): Promise<void> {
  if (!storagePath || storagePath.startsWith('http') || storagePath.includes('unsplash.com')) {
    // Do not attempt to delete external URL pathways or empty paths
    return;
  }
  try {
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
  } catch (err) {
    console.warn(`Failed to delete storage object at path: ${storagePath}`, err);
  }
}
