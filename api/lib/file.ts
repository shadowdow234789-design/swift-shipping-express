export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];
export const ALLOWED_MEDIA_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_VIDEO_TYPES,
];

export interface ValidateFileResult {
  valid: boolean;
  error?: string;
  mediaType: "IMAGE" | "VIDEO";
}

export function validateFile(file: File): ValidateFileResult {
  if (!file.type || !ALLOWED_MEDIA_TYPES.includes(file.type)) {
    return {
      valid: false,
      error:
        "Invalid file type. Only images (JPEG, PNG, WebP) and videos (MP4, WebM) are allowed.",
      mediaType: "IMAGE",
    };
  }

  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

  if (isImage && file.size > MAX_IMAGE_SIZE) {
    return {
      valid: false,
      error: "Image file size must be less than 10 MB.",
      mediaType: "IMAGE",
    };
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE) {
    return {
      valid: false,
      error: "Video file size must be less than 50 MB.",
      mediaType: "VIDEO",
    };
  }

  return {
    valid: true,
    mediaType: isImage ? "IMAGE" : "VIDEO",
  };
}
