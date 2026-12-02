/**
 * Image compressor and validator utility for Super Admin About CMS image uploads.
 * Supports JPG, JPEG, PNG, and WebP files up to 3MB.
 * Resizes large dimensions to max 1200px width/height and compresses to compressed Base64 Data URL.
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxFileSizeBytes?: number;
}

export async function compressAndValidateImage(
  file: File,
  options: CompressionOptions = {}
): Promise<{ dataUrl: string; width: number; height: number; sizeKb: number }> {
  const {
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.82,
    maxFileSizeBytes = 3 * 1024 * 1024 // 3MB limit
  } = options;

  // Validate format
  const validFormats = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (!validFormats.includes(file.type.toLowerCase())) {
    throw new Error("Invalid image format! Only JPG, JPEG, PNG, and WebP images are supported.");
  }

  // Validate raw file size before processing
  if (file.size > maxFileSizeBytes) {
    throw new Error("File size exceeds 3MB! Please upload a smaller image file.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Failed to read image file."));

    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Corrupted image file or unable to load image."));

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate aspect ratio scaling
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          return reject(new Error("Unable to create canvas rendering context for image processing."));
        }

        // Draw image onto canvas with smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to webp or jpeg Data URL
        const mimeType = file.type === "image/png" ? "image/png" : "image/jpeg";
        const dataUrl = canvas.toDataURL(mimeType, quality);

        // Estimate size in KB
        const sizeKb = Math.round((dataUrl.length * (3 / 4)) / 1024);

        resolve({
          dataUrl,
          width,
          height,
          sizeKb
        });
      };

      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
