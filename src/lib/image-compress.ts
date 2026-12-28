export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB strict cap
export const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const MAX_REPORT_DIMENSION = 1600;
const SKIP_COMPRESS_BYTES = 900 * 1024;
const AVATAR_SIZE = 256;

export function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/") || /\.(mp4|mov|webm|avi|mkv|m4v|3gp)$/i.test(file.name);
}

interface LoadedBitmap {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadImageSource(file: File): Promise<LoadedBitmap> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image"));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

async function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<{ blob: Blob; mime: string } | null> {
  const webp = await canvasToBlob(canvas, "image/webp", quality);
  if (webp && webp.type === "image/webp" && webp.size > 0) {
    return { blob: webp, mime: "image/webp" };
  }
  const jpeg = await canvasToBlob(canvas, "image/jpeg", quality);
  if (jpeg && jpeg.size > 0) {
    return { blob: jpeg, mime: "image/jpeg" };
  }
  return null;
}

export interface CompressedPhotoResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  wasCompressed: boolean;
}

/**
 * Downscales large Android/iOS camera photos (e.g. 50MP 8–12 MB JPEGs) to <= 1600px WebP/JPEG
 * (~300–650 KB) so emergency rescue uploads stay crisp and well under the 5 MB total cap.
 */
export async function compressReportPhoto(file: File): Promise<CompressedPhotoResult> {
  const originalBytes = file.size;

  try {
    const loaded = await loadImageSource(file);
    try {
      const maxDim = Math.max(loaded.width, loaded.height);
      if (originalBytes <= SKIP_COMPRESS_BYTES && maxDim <= MAX_REPORT_DIMENSION) {
        return { file, originalBytes, compressedBytes: originalBytes, wasCompressed: false };
      }

      const scale = maxDim > MAX_REPORT_DIMENSION ? MAX_REPORT_DIMENSION / maxDim : 1;
      const targetW = Math.max(1, Math.round(loaded.width * scale));
      const targetH = Math.max(1, Math.round(loaded.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return { file, originalBytes, compressedBytes: originalBytes, wasCompressed: false };
      }
      ctx.drawImage(loaded.source, 0, 0, targetW, targetH);

      const encoded = await encodeCanvas(canvas, 0.82);
      if (!encoded) {
        return { file, originalBytes, compressedBytes: originalBytes, wasCompressed: false };
      }

      if (encoded.blob.size >= originalBytes && originalBytes <= MAX_PHOTO_BYTES) {
        return { file, originalBytes, compressedBytes: originalBytes, wasCompressed: false };
      }

      const ext = encoded.mime === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
      const compressedFile = new File([encoded.blob], `${baseName}.${ext}`, {
        type: encoded.mime,
        lastModified: Date.now(),
      });

      return {
        file: compressedFile,
        originalBytes,
        compressedBytes: compressedFile.size,
        wasCompressed: true,
      };
    } finally {
      loaded.cleanup();
    }
  } catch {
    return { file, originalBytes, compressedBytes: originalBytes, wasCompressed: false };
  }
}

/**
 * Center-crops and compresses a user profile avatar to 256×256 WebP/JPEG (~12–28 KB)
 * so it always persists reliably in localStorage and Firestore's 1 MB document limit.
 */
export async function compressAvatar(file: File): Promise<{ dataUrl: string; sizeBytes: number }> {
  const loaded = await loadImageSource(file);
  try {
    const side = Math.min(loaded.width, loaded.height);
    const sx = Math.max(0, (loaded.width - side) / 2);
    const sy = Math.max(0, (loaded.height - side) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not prepare image canvas");
    }
    ctx.drawImage(loaded.source, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

    let dataUrl = canvas.toDataURL("image/webp", 0.82);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    }

    const sizeBytes = Math.round((dataUrl.length * 3) / 4);
    return { dataUrl, sizeBytes };
  } finally {
    loaded.cleanup();
  }
}
