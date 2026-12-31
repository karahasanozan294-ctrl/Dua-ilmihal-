import { isNativeAndroid, saveNativeFileToDownloads } from './notifications';

export interface SaveFileResult {
  saved: boolean;
  displayName: string;
  fileName: string;
  opened?: boolean;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Dosya base64 formatına dönüştürülemedi.'));
        return;
      }
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => {
      reject(new Error('Dosya okunurken hata oluştu.'));
    };
    reader.readAsDataURL(blob);
  });
}

function inferMimeType(fileName: string, fallback = 'application/octet-stream'): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.csv')) return 'text/csv;charset=utf-8';
  if (lower.endsWith('.ics')) return 'text/calendar;charset=utf-8';
  return fallback;
}

export async function saveBlobToDevice(
  blob: Blob,
  fileName: string,
  options?: { openAfterSave?: boolean }
): Promise<SaveFileResult> {
  const mimeType = blob.type || inferMimeType(fileName);

  if (isNativeAndroid()) {
    const base64Data = await blobToBase64(blob);
    const res = await saveNativeFileToDownloads({
      fileName,
      mimeType,
      base64Data,
      openAfterSave: options?.openAfterSave ?? true,
    });
    if (!res?.saved) {
      throw new Error('Dosya cihazın İndirilenler klasörüne kaydedilemedi.');
    }
    return {
      saved: true,
      fileName: res.fileName || fileName,
      displayName: res.path || `İndirilenler/${fileName}`,
      opened: res.opened,
    };
  }

  // Standard web / desktop / mobile browser download with safe revocation delay
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);

  return {
    saved: true,
    fileName,
    displayName: fileName,
    opened: false,
  };
}
