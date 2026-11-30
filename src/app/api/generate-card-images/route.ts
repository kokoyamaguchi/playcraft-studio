import { NextRequest, NextResponse } from 'next/server';
import { uploadCardImages, UploadedImage } from '@/lib/blob';
import { updateGenerationImages } from '@/lib/db';
import OpenAI from 'openai';

// Reve API Remix endpoint at api.reve.com
// Endpoint: POST https://api.reve.com/v1/image/remix
// Reference images must be base64 encoded, not URLs
const REVE_API_URL = 'https://api.reve.com/v1/image/remix';

interface ReveRemixResponse {
  image: string; // base64 encoded image
  version: string;
  content_violation: boolean;
  request_id: string;
  credits_used: number;
  credits_remaining: number;
}

export const runtime = 'nodejs';
export const maxDuration = 300;

interface Card {
  name: string;
  description: string;
}

// Search for board game card images using OpenAI with web search
async function findReferenceImages(gameName: string, openai: OpenAI): Promise<string[]> {
  console.log(`Searching for reference card images for "${gameName}"...`);
  
  const searchPrompt = `Search the web for images of cards from the board game "${gameName}". 
Find 1-3 high-quality image URLs showing the actual game cards (not box art or gameplay photos).
Look for images that clearly show the card design, layout, and style.

Return ONLY a raw JSON object (no markdown code blocks, no backticks, no explanation) with this exact structure:
{"imageUrls": ["url1", "url2", "url3"]}

The URLs must be direct links to image files (ending in .jpg, .png, .webp, etc.) or from image hosting services like BoardGameGeek (cf.geekdo-images.com).
IMPORTANT: Return ONLY the JSON object itself, nothing else.`;

  try {
    const response = await openai.responses.create({
      model: "gpt-4o",
      tools: [{ type: "web_search_preview" }],
      input: searchPrompt,
    });

    const outputText = response.output_text || '';
    console.log('OpenAI response text:', outputText);
    
    // Extract JSON from response - handle markdown code blocks
    let jsonText = outputText.trim();
    
    // Try to extract from markdown code blocks first
    const codeBlockMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch && codeBlockMatch[1]) {
      jsonText = codeBlockMatch[1].trim();
    }
    
    // If still wrapped, try to find JSON object boundaries
    if (jsonText.includes('```') || !jsonText.startsWith('{')) {
      const jsonStart = jsonText.indexOf('{');
      const jsonEnd = jsonText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
      }
    }
    
    // Clean up any remaining whitespace or newlines
    jsonText = jsonText.trim();
    
    // Validate we have something that looks like JSON
    if (!jsonText.startsWith('{') || !jsonText.endsWith('}')) {
      throw new Error(`Invalid JSON format in response: ${outputText.substring(0, 200)}`);
    }
    
    const result = JSON.parse(jsonText);
    const imageUrls = result.imageUrls || [];
    
    // Validate URLs
    const validUrls: string[] = [];
    for (const url of imageUrls) {
      if (typeof url !== 'string' || !url.startsWith('http')) {
        console.warn(`Invalid URL format: ${url}`);
        continue;
      }
      validUrls.push(url);
    }
    
    if (validUrls.length > 0) {
      console.log(`Found ${validUrls.length} valid reference image URLs for "${gameName}":`, validUrls);
      return validUrls;
    }
    
    throw new Error(`No valid image URLs found in response. Received: ${JSON.stringify(imageUrls)}`);
  } catch (error) {
    console.error('Error searching for reference images:', error);
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse JSON from OpenAI response: ${error.message}`);
    }
    throw error;
  }
  
  throw new Error(`Could not find reference card images for "${gameName}". Please try a different board game.`);
}

export async function POST(request: NextRequest) {
  console.log('Card image generation API route called');
  
  try {
    const apiKey = process.env.REVE_API_KEY;
    
    if (!apiKey) {
      console.error('REVE_API_KEY is not set');
      return NextResponse.json(
        { error: 'Reve API key is not configured', details: 'REVE_API_KEY environment variable is missing' },
        { status: 500 }
      );
    }

    // Check for OpenAI API key (needed for reference image search)
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY is not set');
      return NextResponse.json(
        { error: 'OpenAI API key is not configured', details: 'OPENAI_API_KEY is required to search for reference images' },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return NextResponse.json(
        { error: 'Invalid request body', details: parseError instanceof Error ? parseError.message : 'Failed to parse JSON' },
        { status: 400 }
      );
    }
    
    const { cards, game, generationId: providedGenerationId }: { cards: Card[]; game: string; generationId?: string } = body;

    if (!cards || !Array.isArray(cards) || cards.length === 0) {
      return NextResponse.json(
        { error: 'Cards array is required' },
        { status: 400 }
      );
    }

    // Use provided generationId or generate a fallback
    const generationId = providedGenerationId || `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    console.log(`Generating images for ${cards.length} cards for game: ${game}, generationId: ${generationId}`);

    // Find reference images for the board game using OpenAI web search
    let referenceImages: string[];
    try {
      referenceImages = await findReferenceImages(game, openai);
    } catch (refError) {
      console.error('Failed to find reference images:', refError);
      return NextResponse.json(
        { error: 'Failed to find reference images', details: refError instanceof Error ? refError.message : String(refError) },
        { status: 500 }
      );
    }
    console.log(`Found ${referenceImages.length} reference images for ${game}`);

    // Convert reference image URLs to base64 (Reve API requires base64, not URLs)
    const referenceImagesBase64: string[] = [];
    const conversionErrors: string[] = [];
    
    for (const imageUrl of referenceImages) {
      try {
        console.log(`Converting reference image to base64: ${imageUrl}`);
        
        // Create an AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        const imageResponse = await fetch(imageUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; PlaycraftStudio/1.0)',
            'Accept': 'image/*',
          },
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!imageResponse.ok) {
          const errorText = await imageResponse.text().catch(() => 'No error details');
          throw new Error(`HTTP ${imageResponse.status} ${imageResponse.statusText}: ${errorText.substring(0, 200)}`);
        }
        
        const contentType = imageResponse.headers.get('content-type');
        if (!contentType || !contentType.startsWith('image/')) {
          throw new Error(`Invalid content type: ${contentType}. Expected image/*`);
        }
        
        const imageBuffer = await imageResponse.arrayBuffer();
        if (imageBuffer.byteLength === 0) {
          throw new Error('Image buffer is empty');
        }
        
        if (imageBuffer.byteLength > 10 * 1024 * 1024) {
          throw new Error(`Image too large: ${(imageBuffer.byteLength / 1024 / 1024).toFixed(2)}MB (max 10MB)`);
        }
        
        const base64 = Buffer.from(imageBuffer).toString('base64');
        referenceImagesBase64.push(base64);
        console.log(`Successfully converted image ${imageUrl} to base64 (${(imageBuffer.byteLength / 1024).toFixed(2)}KB)`);
      } catch (imgError) {
        const errorMsg = `Failed to convert image ${imageUrl}: ${imgError instanceof Error ? imgError.message : String(imgError)}`;
        console.error(errorMsg);
        conversionErrors.push(errorMsg);
        // Continue with other images
      }
    }

    if (referenceImagesBase64.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to convert any reference images to base64',
          details: `Attempted ${referenceImages.length} images. Errors: ${conversionErrors.join('; ')}`,
          attemptedUrls: referenceImages,
        },
        { status: 500 }
      );
    }
    
    if (conversionErrors.length > 0) {
      console.warn(`Converted ${referenceImagesBase64.length}/${referenceImages.length} images. Some failed:`, conversionErrors);
    }

    console.log(`Converted ${referenceImagesBase64.length} reference images to base64`);

    const generatedImages: { cardIndex: number; imageBase64: string }[] = [];
    const errors: string[] = [];
    
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      try {
        console.log(`Generating image ${i + 1}/${cards.length} for card: ${card.name}`);
        
        const prompt = `Using the provided reference images of cards from the board game "${game}", generate a new card that looks exactly like the board game's cards. Analyze the look, layout, and aesthetic of the reference cards. Note the features of the card/info necessary, the font, colors, layout, and where each element is located on the card.

Generate a new card that matches the exact layout, style, and fonts of the reference cards. Use the information in the card description below to create the card with all of the features shown in the reference images. If any fields are missing from the description, come up with the information yourself such that the card is balanced. If the description does not match the card format from the reference images, adapt it to match the reference card style.

CARD TO GENERATE:
- Card Name: "${card.name}"
- Card Description: "${card.description}"`;

        // Call Reve API remix endpoint
        // Reve API requires: reference_images (base64 encoded), not URLs
        let response;
        try {
          const requestBody = {
            prompt: prompt,
            reference_images: referenceImagesBase64, // Base64 encoded images, not URLs
            aspect_ratio: '1:1', // Square aspect ratio for cards
            version: 'latest',
          };
          
          console.log(`Calling Reve API at ${REVE_API_URL}`);
          console.log(`Request body keys: ${Object.keys(requestBody)}, reference_images count: ${referenceImagesBase64.length}`);
          
          response = await fetch(REVE_API_URL, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify(requestBody),
          });
        } catch (fetchError) {
          const errorMsg = `Reve API fetch error for ${card.name}: ${fetchError instanceof Error ? fetchError.message : String(fetchError)}`;
          console.error(errorMsg);
          errors.push(errorMsg);
          continue;
        }

        if (!response.ok) {
          const errorText = await response.text();
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch {
            errorData = { message: errorText };
          }
          
          const errorMsg = `Reve API error for ${card.name}: ${response.status} ${response.statusText} - ${errorData.message || errorData.error_code || errorText.substring(0, 500)}`;
          console.error(errorMsg);
          console.error(`Error details:`, errorData);
          errors.push(errorMsg);
          continue;
        }

        const data: ReveRemixResponse = await response.json();
        console.log('Reve API response received:', {
          version: data.version,
          request_id: data.request_id,
          credits_used: data.credits_used,
          content_violation: data.content_violation,
          image_length: data.image?.length || 0,
        });
        
        // Reve API returns image as base64 directly in the 'image' field
        const imageBase64 = data.image;
          
        if (!imageBase64) {
          const errorMsg = `Failed to generate image for ${card.name} - no image data returned. Response: ${JSON.stringify({ ...data, image: data.image ? '[base64 data]' : null })}`;
          console.error(errorMsg);
          errors.push(errorMsg);
          continue;
        }

        if (data.content_violation) {
          console.warn(`Content violation detected for ${card.name}, but continuing...`);
        }

        generatedImages.push({
          cardIndex: i,
          imageBase64: imageBase64,
        });
        
        console.log(`Successfully generated image ${i + 1}/${cards.length} for card: ${card.name}`);
      } catch (error: unknown) {
        const err = error as { message?: string };
        const errorMsg = `Reve API error for ${card.name}: ${err?.message || String(error)}`;
        console.error(errorMsg);
        errors.push(errorMsg);
      }
    }

    if (generatedImages.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to generate any card images', 
          details: 'All image generation attempts failed',
          errors
        },
        { status: 500 }
      );
    }

    console.log(`Successfully generated ${generatedImages.length}/${cards.length} images`);

    // Check if Blob storage is configured
    const blobConfigured = !!process.env.BLOB_READ_WRITE_TOKEN;
    const dbConfigured = !!process.env.DATABASE_URL;
    
    // Only upload to Blob storage if configured
    if (blobConfigured) {
      let uploadedImages: UploadedImage[] = [];
      try {
        console.log(`Uploading ${generatedImages.length} images to Vercel Blob...`);
        uploadedImages = await uploadCardImages(generationId, generatedImages);
        console.log(`Successfully uploaded ${uploadedImages.length} images to Vercel Blob`);
        
        // Store the images blob URLs as JSON in the database (if configured)
        if (dbConfigured) {
          try {
            const imagesBlobUrl = JSON.stringify(uploadedImages);
            await updateGenerationImages(generationId, imagesBlobUrl);
            console.log(`Updated generation ${generationId} with image URLs`);
          } catch (dbError) {
            console.error('Failed to update database with image URLs:', dbError);
          }
        }
        
        return NextResponse.json({
          success: true,
          images: uploadedImages.map(img => ({
            cardIndex: img.cardIndex,
            imageUrl: img.blobUrl,
          })),
          totalGenerated: uploadedImages.length,
          totalRequested: cards.length,
          errors: errors.length > 0 ? errors : undefined,
          generationId,
        });
      } catch (uploadError) {
        console.error('Error uploading images to Vercel Blob:', uploadError);
        // Fall through to return base64 images
      }
    } else {
      console.warn('BLOB_READ_WRITE_TOKEN not configured - returning base64 images');
    }

    // Return base64 images as fallback
    return NextResponse.json({
      success: true,
      images: generatedImages.map(img => ({
        cardIndex: img.cardIndex,
        imageBase64: img.imageBase64,
      })),
      totalGenerated: generatedImages.length,
      totalRequested: cards.length,
      errors: errors.length > 0 ? errors : undefined,
      generationId,
    });
  } catch (error) {
    console.error('Image generation error:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    return NextResponse.json(
      { 
        error: 'Failed to generate card images', 
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}
