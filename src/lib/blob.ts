import { put, del } from '@vercel/blob';

export interface UploadedImage {
  cardIndex: number;
  blobUrl: string;
}

// Upload a single image to Vercel Blob
export async function uploadCardImage(
  generationId: string,
  cardIndex: number,
  imageBase64: string
): Promise<string> {
  const buffer = Buffer.from(imageBase64, 'base64');
  const filename = `generations/${generationId}/card-${cardIndex}.png`;
  
  const blob = await put(filename, buffer, {
    access: 'public',
    contentType: 'image/png',
  });
  
  return blob.url;
}

// Upload multiple card images and return their URLs
export async function uploadCardImages(
  generationId: string,
  images: { cardIndex: number; imageBase64: string }[]
): Promise<UploadedImage[]> {
  const uploadedImages: UploadedImage[] = [];
  
  for (const image of images) {
    const blobUrl = await uploadCardImage(generationId, image.cardIndex, image.imageBase64);
    uploadedImages.push({
      cardIndex: image.cardIndex,
      blobUrl,
    });
  }
  
  return uploadedImages;
}

// Delete all images for a generation
export async function deleteGenerationImages(urls: string[]): Promise<void> {
  for (const url of urls) {
    try {
      await del(url);
    } catch (error) {
      console.error(`Failed to delete blob at ${url}:`, error);
    }
  }
}
