/**
 * Image crop/resize math + canvas transform for FileUpload.
 *
 * Mirrors Filament's FileUpload image pipeline options
 * (automaticallyCropImagesToAspectRatio / imageAspectRatio,
 * automaticallyResizeImagesToWidth/Height/Mode/Upscale and the image
 * editor's aspect-ratio options + circle cropper) without the
 * FilePond crop/edit/resize/transform plugins: the transform runs on
 * a canvas before the upload adapter sees the file.
 */

export type ImageResizeMode = 'cover' | 'contain' | 'force';

export interface ImageTransformOptions {
  /** Crop to this aspect ratio first, e.g. '16:9' or 1.78 */
  aspectRatio?: string | number | null;
  /** Target output width in px */
  targetWidth?: number | null;
  /** Target output height in px */
  targetHeight?: number | null;
  /** cover: fill target box (crop), contain: fit inside, force: stretch */
  mode?: ImageResizeMode;
  /** Allow enlarging beyond the source size (default false) */
  upscale?: boolean;
  /** Crop window zoom (1 = largest window for the aspect; editor) */
  zoom?: number;
  /** Crop window centre offset, -1..1 of the available slack (editor) */
  offsetX?: number;
  offsetY?: number;
}

export interface ImageTransformPlan {
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  outputWidth: number;
  outputHeight: number;
}

export function parseAspectRatio(
  ratio: string | number | null | undefined
): number | null {
  if (ratio === null || ratio === undefined) return null;
  if (typeof ratio === 'number') return ratio > 0 ? ratio : null;
  const match = ratio.trim().match(/^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/);
  if (match) {
    const denominator = Number(match[2]);
    return denominator > 0 ? Number(match[1]) / denominator : null;
  }
  const numeric = Number(ratio);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

/** Pure crop/resize plan; null when no transform is needed. */
export function computeImageTransform(
  sourceWidth: number,
  sourceHeight: number,
  options: ImageTransformOptions
): ImageTransformPlan | null {
  if (sourceWidth <= 0 || sourceHeight <= 0) return null;
  const ratio = parseAspectRatio(options.aspectRatio);
  const targetWidth = options.targetWidth ?? null;
  const targetHeight = options.targetHeight ?? null;
  const mode = options.mode ?? 'cover';
  const upscale = options.upscale ?? false;

  if (!ratio && !targetWidth && !targetHeight) return null;

  // Crop window: largest rect of the requested aspect (or the target
  // box aspect in cover mode), shrunk by zoom, centred + offset.
  const cropRatio =
    ratio ??
    (mode === 'cover' && targetWidth && targetHeight
      ? targetWidth / targetHeight
      : null);
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  if (cropRatio) {
    if (sourceWidth / sourceHeight > cropRatio) {
      cropWidth = Math.round(sourceHeight * cropRatio);
    } else {
      cropHeight = Math.round(sourceWidth / cropRatio);
    }
  }
  const zoom = Math.max(1, options.zoom ?? 1);
  cropWidth = Math.max(1, Math.round(cropWidth / zoom));
  cropHeight = Math.max(1, Math.round(cropHeight / zoom));
  const slackX = sourceWidth - cropWidth;
  const slackY = sourceHeight - cropHeight;
  const clampOffset = (value: number | undefined) =>
    Math.max(-1, Math.min(1, value ?? 0));
  const cropX = Math.round(slackX / 2 + (clampOffset(options.offsetX) * slackX) / 2);
  const cropY = Math.round(slackY / 2 + (clampOffset(options.offsetY) * slackY) / 2);

  let outputWidth = cropWidth;
  let outputHeight = cropHeight;
  if (targetWidth || targetHeight) {
    if (mode === 'force' && targetWidth && targetHeight) {
      outputWidth = targetWidth;
      outputHeight = targetHeight;
    } else if (targetWidth && targetHeight) {
      // cover already cropped to the box aspect; contain fits inside.
      const scale =
        mode === 'cover'
          ? targetWidth / cropWidth
          : Math.min(targetWidth / cropWidth, targetHeight / cropHeight);
      outputWidth = Math.round(cropWidth * scale);
      outputHeight = Math.round(cropHeight * scale);
    } else if (targetWidth) {
      outputWidth = targetWidth;
      outputHeight = Math.round((cropHeight * targetWidth) / cropWidth);
    } else if (targetHeight) {
      outputHeight = targetHeight;
      outputWidth = Math.round((cropWidth * targetHeight) / cropHeight);
    }
  }
  if (!upscale) {
    const scale = Math.min(1, cropWidth / outputWidth, cropHeight / outputHeight);
    if (scale < 1) {
      outputWidth = Math.max(1, Math.round(outputWidth * scale));
      outputHeight = Math.max(1, Math.round(outputHeight * scale));
    }
  }

  if (
    cropX === 0 &&
    cropY === 0 &&
    cropWidth === sourceWidth &&
    cropHeight === sourceHeight &&
    outputWidth === sourceWidth &&
    outputHeight === sourceHeight
  ) {
    return null;
  }
  return { cropX, cropY, cropWidth, cropHeight, outputWidth, outputHeight };
}

/**
 * Apply the transform to an image File on a canvas. Returns the
 * original file when no transform applies or canvas is unavailable
 * (e.g. jsdom, SVG without intrinsic size).
 */
export async function transformImageFile(
  file: File,
  options: ImageTransformOptions
): Promise<File> {
  if (!/^image\//.test(file.type) || file.type === 'image/svg+xml') return file;
  if (typeof document === 'undefined') return file;
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load image'));
      img.src = url;
    });
    const plan = computeImageTransform(image.naturalWidth, image.naturalHeight, options);
    if (!plan) return file;
    const canvas = document.createElement('canvas');
    canvas.width = plan.outputWidth;
    canvas.height = plan.outputHeight;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(
      image,
      plan.cropX,
      plan.cropY,
      plan.cropWidth,
      plan.cropHeight,
      0,
      0,
      plan.outputWidth,
      plan.outputHeight
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.92)
    );
    if (!blob) return file;
    return new File([blob], file.name, {
      type: blob.type || file.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
