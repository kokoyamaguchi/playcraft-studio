import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb } from 'pdf-lib';

export const runtime = 'nodejs';

interface CardImage {
  cardIndex: number;
  imageBase64?: string;
  imageUrl?: string;
}

// A4 dimensions in points (72 DPI) - matches Figma
const A4_WIDTH = 595;
const A4_HEIGHT = 842;

// Layout from Figma design (node 17:587)
// All measurements in points (matching Figma at 72 DPI)
const LAYOUT = {
  // Card dimensions
  cardWidth: 159,
  cardHeight: 238,
  
  // Grid configuration
  columns: 3,
  rows: 3,
  
  // Margins (from Figma)
  marginLeft: 26,
  marginTop: 37,
  
  // Gaps between cards (from Figma)
  gapX: 35,  // horizontal gap between cards
  gapY: 27,  // vertical gap between cards
};

function calculateCardPosition(index: number) {
  const col = index % LAYOUT.columns;
  const row = Math.floor(index / LAYOUT.columns);
  
  // Calculate X position
  const x = LAYOUT.marginLeft + col * (LAYOUT.cardWidth + LAYOUT.gapX);
  
  // Calculate Y position (PDF coordinates start from bottom-left, so we flip Y)
  const topY = LAYOUT.marginTop + row * (LAYOUT.cardHeight + LAYOUT.gapY);
  const y = A4_HEIGHT - topY - LAYOUT.cardHeight;
  
  return { x, y };
}

export async function POST(request: NextRequest) {
  console.log('PDF generation API route called');
  
  try {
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
    
    const { cardImages, title }: { cardImages: CardImage[]; title: string } = body;

    if (!cardImages || !Array.isArray(cardImages) || cardImages.length === 0) {
      return NextResponse.json(
        { error: 'Card images array is required' },
        { status: 400 }
      );
    }

    console.log(`Creating PDF with ${cardImages.length} card images...`);

    // Create PDF document
    const pdfDoc = await PDFDocument.create();
    
    // Cards per page (3x3 grid = 9 cards)
    const cardsPerPage = LAYOUT.columns * LAYOUT.rows;
    
    // Sort images by card index to maintain order
    const sortedImages = [...cardImages].sort((a, b) => a.cardIndex - b.cardIndex);
    
    // Calculate number of pages needed
    const totalPages = Math.ceil(sortedImages.length / cardsPerPage);
    console.log(`Creating ${totalPages} page(s) for ${sortedImages.length} cards`);
    console.log(`Card dimensions: ${LAYOUT.cardWidth} x ${LAYOUT.cardHeight} points`);
    
    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      // Create new page with A4 dimensions
      const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      
      // Fill with white background
      page.drawRectangle({
        x: 0,
        y: 0,
        width: A4_WIDTH,
        height: A4_HEIGHT,
        color: rgb(1, 1, 1),
      });
      
      // Get cards for this page
      const startIndex = pageIndex * cardsPerPage;
      const endIndex = Math.min(startIndex + cardsPerPage, sortedImages.length);
      const pageCards = sortedImages.slice(startIndex, endIndex);
      
      // Place each card on the page
      for (let i = 0; i < pageCards.length; i++) {
        const cardImage = pageCards[i];
        const { x, y } = calculateCardPosition(i);
        
        try {
          let imageBytes: Uint8Array;
          
          // Handle both base64 and URL-based images
          if (cardImage.imageUrl) {
            // Fetch the image from URL
            const response = await fetch(cardImage.imageUrl);
            if (!response.ok) {
              console.error(`Failed to fetch image from URL: ${cardImage.imageUrl}`);
              continue;
            }
            const arrayBuffer = await response.arrayBuffer();
            imageBytes = new Uint8Array(arrayBuffer);
          } else if (cardImage.imageBase64) {
            // Decode base64 to Uint8Array
            imageBytes = Uint8Array.from(atob(cardImage.imageBase64), c => c.charCodeAt(0));
          } else {
            console.error(`No image data for card ${cardImage.cardIndex}`);
            continue;
          }
          
          // Try to embed as PNG first (for transparency support)
          let image;
          try {
            image = await pdfDoc.embedPng(imageBytes);
          } catch {
            // If PNG fails, try JPEG
            try {
              image = await pdfDoc.embedJpg(imageBytes);
            } catch (jpgError) {
              console.error(`Failed to embed image ${cardImage.cardIndex}:`, jpgError);
              continue;
            }
          }
          
          // Draw the image at the calculated position
          page.drawImage(image, {
            x,
            y,
            width: LAYOUT.cardWidth,
            height: LAYOUT.cardHeight,
          });
          
          console.log(`Placed card ${cardImage.cardIndex} at (${x}, ${y})`);
        } catch (embedError) {
          console.error(`Failed to process image ${cardImage.cardIndex}:`, embedError);
        }
      }
      
      console.log(`Completed page ${pageIndex + 1}/${totalPages} with ${pageCards.length} cards`);
    }

    // Save the PDF
    const pdfBytes = await pdfDoc.save();
    console.log(`PDF generated successfully, size: ${(pdfBytes.length / 1024).toFixed(2)} KB`);

    // Return PDF as response
    const sanitizedTitle = (title || 'expansion-cards').replace(/[^a-z0-9]/gi, '_');
    
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${sanitizedTitle}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      { 
        error: 'Failed to generate PDF', 
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}
