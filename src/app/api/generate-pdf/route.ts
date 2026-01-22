import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { PDFDocument, rgb } from 'pdf-lib';

// Configure runtime to use Node.js (not edge runtime)
export const runtime = 'nodejs';
// Set max duration to 5 minutes (300 seconds) for image generation
export const maxDuration = 300;

export async function POST(request: NextRequest) {
  console.log('PDF generation API route called');
  
  try {
    console.log('Checking OpenAI API key...');
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY is not set');
      return NextResponse.json(
        { error: 'OpenAI API key is not configured', details: 'OPENAI_API_KEY environment variable is missing' },
        { status: 500 }
      );
    }
    console.log('OpenAI API key found');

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
    
    const { cards, game, title } = body;

    console.log('Received request body:', JSON.stringify({ cardsCount: cards?.length, game, title }, null, 2));

    if (!cards || !Array.isArray(cards) || cards.length === 0) {
      return NextResponse.json(
        { error: 'Cards array is required' },
        { status: 400 }
      );
    }

    // Validate card structure
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (!card || typeof card !== 'object') {
        return NextResponse.json(
          { error: `Invalid card at index ${i}: card must be an object` },
          { status: 400 }
        );
      }
      if (!card.name || typeof card.name !== 'string') {
        return NextResponse.json(
          { error: `Invalid card at index ${i}: card.name is required and must be a string` },
          { status: 400 }
        );
      }
      if (!card.description || typeof card.description !== 'string') {
        return NextResponse.json(
          { error: `Invalid card at index ${i}: card.description is required and must be a string` },
          { status: 400 }
        );
      }
    }

    console.log(`Generating PDF for ${cards.length} cards...`);

    // Generate images for each card using OpenAI
    const cardImages: Uint8Array[] = [];
    const errors: string[] = [];
    
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      try {
        console.log(`Generating image ${i + 1}/${cards.length} for card: ${card.name}`);
        
        const prompt = `Create a professional board game card design for "${card.name}" from the game "${game}". 
        
Card Description: ${card.description}

The card should:
- Look like a real board game card with proper proportions (standard playing card size ratio)
- Have a clean, professional design suitable for printing
- Include the card name prominently
- Have a white or light background
- Be suitable for a board game expansion pack
- Use colors and styling appropriate for a board game card`;

        console.log(`Calling OpenAI images.generate API for card: ${card.name}`);
        console.log(`Prompt length: ${prompt.length} characters`);
        
        let response;
        try {
          response = await openai.images.generate({
            model: "dall-e-3",
            prompt: prompt,
            size: "1024x1024",
            quality: "standard",
            n: 1,
            response_format: "url",
          });
        } catch (apiError: unknown) {
          const err = apiError as { message?: string; status?: number; code?: string };
          const errorMsg = `OpenAI API error for ${card.name}: ${err?.message || String(apiError)}. Status: ${err?.status}. Code: ${err?.code}`;
          console.error(errorMsg);
          console.error('Full API error:', apiError);
          errors.push(errorMsg);
          continue;
        }

        console.log(`OpenAI response received for card ${card.name}`);

        // Check response structure
        if (!response || !response.data || !Array.isArray(response.data) || response.data.length === 0) {
          const errorMsg = `Invalid response structure for ${card.name}. Response: ${JSON.stringify(response)}`;
          console.error(errorMsg);
          errors.push(errorMsg);
          continue;
        }

        const imageUrl = response.data[0]?.url;
        if (!imageUrl) {
          const errorMsg = `Failed to generate image for ${card.name} - no URL returned. Response data: ${JSON.stringify(response.data)}`;
          console.error(errorMsg);
          errors.push(errorMsg);
          continue;
        }

        console.log(`Downloading image from URL for card ${card.name}`);
        // Download the image
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
          const errorMsg = `Failed to download image for ${card.name}: ${imageResponse.status} ${imageResponse.statusText}`;
          console.error(errorMsg);
          errors.push(errorMsg);
          continue;
        }
        
        const imageBuffer = new Uint8Array(await imageResponse.arrayBuffer());
        cardImages.push(imageBuffer);
        console.log(`Successfully generated image ${i + 1}/${cards.length}`);
      } catch (error) {
        const errorMsg = `Error generating image for card ${card.name}: ${error instanceof Error ? error.message : String(error)}`;
        console.error(errorMsg);
        console.error('Full error:', error);
        errors.push(errorMsg);
        // Continue with other cards even if one fails
      }
    }

    if (cardImages.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to generate any card images', 
          details: 'All image generation attempts failed',
          errors: errors.length > 0 ? errors : ['No specific error messages captured']
        },
        { status: 500 }
      );
    }

    console.log(`Successfully generated ${cardImages.length} images, creating PDF...`);

    // Create PDF with A4 size (595.28 x 841.89 points)
    const pdfDoc = await PDFDocument.create();
    
    // A4 dimensions in points
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 20;
    
    // Card dimensions for layout (standard playing card: 2.5" x 3.5" = 180 x 252 points)
    const cardWidth = 180;
    const cardHeight = 252;
    
    // Calculate how many cards fit per row (2-3 cards per row on A4)
    const cardsPerRow = Math.floor((pageWidth - 2 * margin) / (cardWidth + 20));
    const cardsPerColumn = Math.floor((pageHeight - 2 * margin) / (cardHeight + 20));
    const cardsPerPage = cardsPerRow * cardsPerColumn;
    
    const spacingX = ((pageWidth - 2 * margin) - (cardsPerRow * cardWidth)) / (cardsPerRow + 1);
    const spacingY = ((pageHeight - 2 * margin) - (cardsPerColumn * cardHeight)) / (cardsPerColumn + 1);

    let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    
    // Fill with white background
    currentPage.drawRectangle({
      x: 0,
      y: 0,
      width: pageWidth,
      height: pageHeight,
      color: rgb(1, 1, 1),
    });

    let cardIndex = 0;
    
    for (let i = 0; i < cardImages.length; i++) {
      // Check if we need a new page
      if (cardIndex >= cardsPerPage) {
        currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
        currentPage.drawRectangle({
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
          color: rgb(1, 1, 1),
        });
        cardIndex = 0;
      }

      const row = Math.floor(cardIndex / cardsPerRow);
      const col = cardIndex % cardsPerRow;
      
      const x = margin + spacingX + col * (cardWidth + spacingX);
      // PDF coordinates start from bottom-left, so we need to flip Y
      const y = pageHeight - margin - spacingY - (row + 1) * cardHeight - row * spacingY;

      try {
        // Embed the PNG image
        const pngImage = await pdfDoc.embedPng(cardImages[i]);
        
        // Draw the image scaled to fit the card dimensions
        currentPage.drawImage(pngImage, {
          x,
          y,
          width: cardWidth,
          height: cardHeight,
        });
      } catch (embedError) {
        console.error(`Failed to embed image ${i}:`, embedError);
        // Try as JPEG if PNG fails
        try {
          const jpgImage = await pdfDoc.embedJpg(cardImages[i]);
          currentPage.drawImage(jpgImage, {
            x,
            y,
            width: cardWidth,
            height: cardHeight,
          });
        } catch (jpgError) {
          console.error(`Failed to embed image ${i} as JPEG:`, jpgError);
          // Skip this image
        }
      }

      cardIndex++;
    }

    // Save the PDF
    const pdfBytes = await pdfDoc.save();
    console.log(`PDF generated successfully, size: ${pdfBytes.length} bytes`);

    // Return PDF as response
    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${(title || 'cards').replace(/[^a-z0-9]/gi, '_')}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('Error stack:', errorStack);
    
    // Ensure we always return valid JSON
    try {
      return NextResponse.json(
        { 
          error: 'Failed to generate PDF', 
          details: errorMessage,
          stack: process.env.NODE_ENV === 'development' ? errorStack : undefined,
          type: error instanceof Error ? error.constructor.name : typeof error
        },
        { 
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
    } catch (jsonError) {
      // Fallback if JSON serialization fails
      console.error('Failed to serialize error response:', jsonError);
      return new NextResponse(
        JSON.stringify({ 
          error: 'Failed to generate PDF', 
          details: String(errorMessage)
        }),
        { 
          status: 500,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
    }
  }
}
