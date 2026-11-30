/**
 * Designing Page component assembly (8:233)
 */

'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from './Navigation';
import Link from 'next/link';

interface Card {
  name: string;
  description: string;
}

interface CardImage {
  cardIndex: number;
  imageBase64: string;
}

// Generate card images in the background and store in sessionStorage
// Now also uploads to Vercel Blob and stores URLs in Neon
async function generateCardImages(cards: Card[], game: string, generationId: string) {
  try {
    // Mark that generation has started
    sessionStorage.setItem(`cardImages_status_${generationId}`, 'generating');
    
    const response = await fetch('/api/generate-card-images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ cards, game, generationId }),
    });

    if (!response.ok) {
      let errorData: { error?: string; details?: string; errors?: string[] } = { error: 'Unknown error' };
      try {
        const text = await response.text();
        console.error('Card image generation error response:', text);
        if (text) {
          errorData = JSON.parse(text);
        }
      } catch (e) {
        console.error('Failed to parse error response:', e);
      }
      console.error('Card image generation error:', errorData);
      sessionStorage.setItem(`cardImages_status_${generationId}`, 'error');
      const errorMessage = errorData.error || errorData.details || 'Failed to generate images';
      sessionStorage.setItem(`cardImages_error_${generationId}`, errorMessage);
      return;
    }

    const result = await response.json();
    
    if (result.success && result.images && result.images.length > 0) {
      // Store images in sessionStorage (now contains URLs instead of base64)
      sessionStorage.setItem(`cardImages_${generationId}`, JSON.stringify(result.images));
      sessionStorage.setItem(`cardImages_status_${generationId}`, 'complete');
      console.log(`Successfully generated ${result.images.length} card images and stored in Vercel Blob`);
    } else {
      sessionStorage.setItem(`cardImages_status_${generationId}`, 'error');
      sessionStorage.setItem(`cardImages_error_${generationId}`, 'No images generated');
    }
  } catch (error) {
    console.error('Error generating card images:', error);
    sessionStorage.setItem(`cardImages_status_${generationId}`, 'error');
    sessionStorage.setItem(`cardImages_error_${generationId}`, error instanceof Error ? error.message : 'Unknown error');
  }
}

export default function DesigningPage() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(true);
  const hasGeneratedRef = useRef(false);

  useEffect(() => {
    // Prevent duplicate calls
    if (hasGeneratedRef.current) {
      return;
    }
    
    const generateExpansion = async () => {
      hasGeneratedRef.current = true;
      try {
        // Get expansion data from sessionStorage
        const expansionDataStr = sessionStorage.getItem('expansionData');
        if (!expansionDataStr) {
          router.push('/create');
          return;
        }

        const expansionData = JSON.parse(expansionDataStr);

        // Call the API
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(expansionData),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          console.error('API Error Response:', errorData);
          throw new Error(errorData.error || errorData.details || `Failed to generate expansion: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        
        // The API returns a generationId (from database or local fallback)
        const generationId = result.generationId;
        
        if (!generationId) {
          throw new Error('No generation ID returned from API');
        }
        
        console.log(`Generation ID: ${generationId}`);
        
        // Store result in sessionStorage for result page (for immediate access)
        sessionStorage.setItem('expansionResult', JSON.stringify(result));
        sessionStorage.setItem('currentGenerationId', generationId);
        
        // Also store in localStorage as fallback (for when database isn't configured)
        const normalizedInputData = {
          boardGame: expansionData.boardGame,
          expansionMode: expansionData.expansionMode,
          goals: typeof expansionData.goals === 'string' 
            ? expansionData.goals 
            : (Array.isArray(expansionData.goals) ? expansionData.goals.join(', ') : ''),
          cardCount: expansionData.cardCount,
          playerCount: expansionData.playerCount,
        };
        
        const storedExpansions = JSON.parse(localStorage.getItem('expansions') || '[]');
        const expansionToStore = {
          id: generationId,
          ...result,
          createdAt: new Date().toISOString(),
          inputData: normalizedInputData,
        };
        storedExpansions.push(expansionToStore);
        localStorage.setItem('expansions', JSON.stringify(storedExpansions));
        
        // Start generating card images in the background
        console.log('Starting card image generation...');
        generateCardImages(result.cards, result.game, generationId);
        
        setIsGenerating(false);
        
        // Redirect to result page with generation ID after a short delay
        setTimeout(() => {
          router.push(`/result?id=${generationId}`);
        }, 1000);
      } catch (error) {
        console.error('Error generating expansion:', error);
        setIsGenerating(false);
        // Still redirect to result page (will show error or fallback)
        setTimeout(() => {
          router.push('/result');
        }, 1000);
      }
    };

    generateExpansion();
  }, [router]);

  return (
    <div 
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--token-alias-color-background-base)' }}
    >
      <Navigation />
      
      <main className="max-w-[1348px] mx-auto mt-[49px] px-4 pb-24">
        <div className="bg-white rounded-[24px] h-[735px] flex flex-col items-center justify-center p-8 lg:p-12 shadow-sm">
          <div className="max-w-[504px] w-full flex flex-col gap-10 items-center">
            <h1 
              className="text-center"
              style={{ 
                fontFamily: 'var(--font-instrument-serif), serif',
                fontSize: '32px',
                fontWeight: 'var(--font-weight-regular)',
                color: 'var(--color-text-primary)',
              }}
            >
              Designing new <span className="italic">expansion ...</span>
            </h1>
            
            {/* Skeleton Loading UI */}
            <div className="w-full border-2 border-dashed border-[#d9d9d9] rounded-[16px] p-6 flex flex-col gap-14">
              <div className="bg-[#d9d9d9] h-10 rounded-[16px] w-full animate-pulse" />
              <div className="flex flex-col gap-4">
                <div className="bg-[#d9d9d9] h-8 rounded-[16px] w-[266px] animate-pulse" />
                <div className="bg-[#d9d9d9] h-6 rounded-[16px] w-[195px] animate-pulse" />
                <div className="bg-[#d9d9d9] h-6 rounded-[16px] w-full animate-pulse" />
                <div className="flex gap-2">
                  <div className="bg-[#d9d9d9] h-4 rounded-[16px] w-16 animate-pulse" />
                  <div className="bg-[#d9d9d9] h-4 rounded-[16px] w-16 animate-pulse" />
                  <div className="bg-[#d9d9d9] h-4 rounded-[16px] w-16 animate-pulse" />
                </div>
              </div>
            </div>
            
            <Link 
              href="/create"
              className="underline text-[#636363] hover:text-black transition-colors"
              style={{ 
                fontFamily: 'var(--font-instrument-sans), sans-serif',
                fontSize: '12px',
              }}
            >
              cancel expansion
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
