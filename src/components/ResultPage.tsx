/**
 * Result Page component assembly (8:235)
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Navigation from './Navigation';
import Link from 'next/link';
import Image from 'next/image';

const imgRectangle10 = "https://www.figma.com/api/mcp/asset/0938cbb5-877d-441e-8695-8efbe4f91fb1";
const imgRectangle8 = "https://www.figma.com/api/mcp/asset/0063aecd-197d-4fb5-84e0-5cdcec4473c7";
const imgRectangle9 = "https://www.figma.com/api/mcp/asset/4622ef1a-56d6-4b02-ac25-f212f2d0fc35";

interface ExpansionCard {
  name: string;
  description: string;
}

interface CardImage {
  cardIndex: number;
  imageBase64?: string;
  imageUrl?: string;
}

interface ExpansionResult {
  id?: string;
  title: string;
  description: string;
  game: string;
  cards: ExpansionCard[];
  changes: string[];
  tags: string[];
}

type ImageGenerationStatus = 'idle' | 'generating' | 'complete' | 'error';

export default function ResultPage() {
  const searchParams = useSearchParams();
  const [expansionData, setExpansionData] = useState<ExpansionResult | null>(null);
  const [expansionId, setExpansionId] = useState<string | null>(null);
  const [cardImages, setCardImages] = useState<CardImage[] | null>(null);
  const [imageStatus, setImageStatus] = useState<ImageGenerationStatus>('idle');
  const [imageError, setImageError] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Check sessionStorage for pre-generated images
  const checkForPreGeneratedImages = useCallback((id: string) => {
    const status = sessionStorage.getItem(`cardImages_status_${id}`);
    
    if (status === 'complete') {
      const imagesStr = sessionStorage.getItem(`cardImages_${id}`);
      if (imagesStr) {
        try {
          const images = JSON.parse(imagesStr);
          setCardImages(images);
          setImageStatus('complete');
          return true;
        } catch (e) {
          console.error('Error parsing card images:', e);
        }
      }
    } else if (status === 'generating') {
      setImageStatus('generating');
      return false;
    } else if (status === 'error') {
      const error = sessionStorage.getItem(`cardImages_error_${id}`);
      setImageError(error || 'Unknown error');
      setImageStatus('error');
      return false;
    }
    
    return false;
  }, []);

  // Poll for image generation status
  useEffect(() => {
    if (!expansionId || imageStatus === 'complete' || imageStatus === 'error') {
      return;
    }

    // Check immediately
    if (checkForPreGeneratedImages(expansionId)) {
      return;
    }

    // If generating, poll every 2 seconds
    if (imageStatus === 'generating') {
      const interval = setInterval(() => {
        const status = sessionStorage.getItem(`cardImages_status_${expansionId}`);
        
        if (status === 'complete') {
          const imagesStr = sessionStorage.getItem(`cardImages_${expansionId}`);
          if (imagesStr) {
            try {
              const images = JSON.parse(imagesStr);
              setCardImages(images);
              setImageStatus('complete');
            } catch (e) {
              console.error('Error parsing card images:', e);
            }
          }
          clearInterval(interval);
        } else if (status === 'error') {
          const error = sessionStorage.getItem(`cardImages_error_${expansionId}`);
          setImageError(error || 'Unknown error');
          setImageStatus('error');
          clearInterval(interval);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [expansionId, imageStatus, checkForPreGeneratedImages]);

  const handlePrintMaterials = async () => {
    if (!expansionData || isGeneratingPDF) return;
    
    // Check if images are still generating
    if (imageStatus === 'generating') {
      alert('Card images are still being generated. Please wait a moment and try again.');
      return;
    }
    
    // Check if there was an error
    if (imageStatus === 'error') {
      alert(`Failed to generate card images:\n\n${imageError || 'Unknown error'}\n\nPlease try creating a new expansion.`);
      return;
    }
    
    // Check if images are ready
    if (!cardImages || cardImages.length === 0) {
      alert('Card images are not available. Please try creating a new expansion.');
      return;
    }
    
    // Generate the PDF with the cached images
    setIsGeneratingPDF(true);
    
    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cardImages: cardImages,
          title: expansionData.title,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || errorData.details || 'Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Error generating PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate PDF. Please try again.';
      alert(`Failed to generate PDF:\n\n${errorMessage}`);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    setExpansionId(id);
    
    if (id) {
      // Check for pre-generated images first (from sessionStorage during generation)
      checkForPreGeneratedImages(id);
      
      // Fetch expansion data from the API (Neon database) with localStorage fallback
      const fetchGeneration = async () => {
        // Try API first
        try {
          const response = await fetch(`/api/generations/${id}`);
          if (response.ok) {
            const data = await response.json();
            if (data.generation) {
              const gen = data.generation;
              setExpansionData({
                id: gen.id,
                title: gen.title,
                description: gen.description,
                game: gen.game,
                cards: gen.cards,
                changes: gen.changes,
                tags: gen.tags,
              });
              
              // If images are stored in the database, load them
              if (gen.images_blob_url && imageStatus !== 'complete') {
                try {
                  const images = JSON.parse(gen.images_blob_url);
                  if (images && images.length > 0) {
                    setCardImages(images.map((img: { cardIndex: number; blobUrl: string }) => ({
                      cardIndex: img.cardIndex,
                      imageUrl: img.blobUrl,
                    })));
                    setImageStatus('complete');
                  }
                } catch (e) {
                  console.error('Error parsing images from database:', e);
                }
              }
              return;
            }
          }
        } catch (error) {
          console.error('Error fetching generation from API:', error);
        }
        
        // Fallback to localStorage
        try {
          const storedExpansionsStr = localStorage.getItem('expansions');
          if (storedExpansionsStr) {
            const storedExpansions = JSON.parse(storedExpansionsStr);
            const expansion = storedExpansions.find((exp: ExpansionResult) => exp.id === id);
            if (expansion) {
              setExpansionData(expansion);
              return;
            }
          }
        } catch (error) {
          console.error('Error loading expansion from localStorage:', error);
        }
        
        // Final fallback to sessionStorage (for immediate access after generation)
        const resultStr = sessionStorage.getItem('expansionResult');
        if (resultStr) {
          try {
            const result = JSON.parse(resultStr);
            setExpansionData(result);
          } catch (error) {
            console.error('Error parsing expansion result:', error);
          }
        }
      };
      
      fetchGeneration();
    } else {
      // No ID provided - fallback to sessionStorage
      const resultStr = sessionStorage.getItem('expansionResult');
      if (resultStr) {
        try {
          const result = JSON.parse(resultStr);
          setExpansionData(result);
        } catch (error) {
          console.error('Error parsing expansion result:', error);
        }
      }
    }
  }, [searchParams, checkForPreGeneratedImages, imageStatus]);

  // Fallback data if no expansion data is found
  const displayData: ExpansionResult = expansionData || {
    title: 'The Balanced Expansion',
    description: 'This expansion adds new content and adjustments that build on the original game while preserving its core mechanics and feel.',
    game: 'Machi Koro',
    cards: [
      { name: 'card 1', description: 'card description' },
      { name: 'card 2', description: 'card description' },
      { name: 'card 3', description: 'card description' },
    ],
    changes: [
      'Adds a new card type that rewards timing and planning',
      'Introduces a small rule adjustment to speed up turns',
      'Keeps all original victory conditions intact',
    ],
    tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'],
  };

  // Determine button text based on status
  const getButtonText = () => {
    if (isGeneratingPDF) return 'Creating PDF...';
    if (imageStatus === 'generating') return 'Generating Cards...';
    if (imageStatus === 'error') return 'Generation Failed';
    if (imageStatus === 'complete') return 'Print Materials';
    return 'Print Materials';
  };

  const isButtonDisabled = isGeneratingPDF || imageStatus === 'generating';

  return (
    <div 
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--token-alias-color-background-base)' }}
    >
      <Navigation />
      
      <main className="max-w-[1348px] mx-auto mt-[49px] px-4 pb-24 relative">
        <Link 
          href="/library"
          className="absolute -top-10 left-4 text-[12px] text-black hover:underline"
          style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}
        >
          ← back to Library
        </Link>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="bg-white rounded-[32px] p-8 lg:p-12 shadow-sm flex-1 max-w-[794px]">
            <h1 
              className="mb-8"
              style={{ 
                fontFamily: 'var(--font-instrument-serif), serif',
                fontSize: '50px',
                fontWeight: 'var(--font-weight-regular)',
                color: 'var(--color-text-primary)',
              }}
            >
              {displayData.title.split(' ').map((word, idx, arr) => {
                const isLastWord = idx === arr.length - 1;
                const isExpansion = word.toLowerCase() === 'expansion';
                return (
                  <span key={idx}>
                    {isLastWord && isExpansion ? (
                      <span className="italic">{word}</span>
                    ) : (
                      <>
                        {word}
                        {idx < arr.length - 1 && ' '}
                      </>
                    )}
                  </span>
                );
              })}
            </h1>
            
            <div className="flex flex-col gap-12">
              {/* Overview */}
              <section className="flex flex-col gap-4">
                <h2 
                  className="italic"
                  style={{ 
                    fontFamily: 'var(--font-instrument-serif), serif',
                    fontSize: '24px',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  Expansion Overview
                </h2>
                <div className="space-y-4">
                  <div>
                    <p style={{ fontFamily: 'var(--font-instrument-sans), sans-serif', fontSize: '14px', fontWeight: 'bold' }}>
                      Game: {displayData.game}
                    </p>
                    <p style={{ fontFamily: 'var(--font-instrument-sans), sans-serif', fontSize: '14px' }}>
                      {displayData.description}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {displayData.tags.map(tag => (
                      <span 
                        key={tag}
                        className="bg-black/10 px-2 py-1 rounded text-[10px] lowercase"
                        style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              
              {/* Details grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <section className="flex flex-col gap-2">
                  <h3 className="italic" style={{ fontFamily: 'var(--font-instrument-serif), serif', fontSize: '24px' }}>
                    What's included
                  </h3>
                  <ul className="list-disc list-inside text-[14px]" style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}>
                    {displayData.cards.map((card, idx) => (
                      <li key={idx}>
                        <strong>{card.name}</strong> - {card.description}
                      </li>
                    ))}
                  </ul>
                </section>
                
                <section className="flex flex-col gap-2">
                  <h3 className="italic" style={{ fontFamily: 'var(--font-instrument-serif), serif', fontSize: '24px' }}>
                    How the game changes
                  </h3>
                  <ul className="list-disc list-inside text-[14px]" style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}>
                    {displayData.changes.map((change, idx) => (
                      <li key={idx}>{change}</li>
                    ))}
                  </ul>
                </section>
              </div>
              
              <div className="pt-8 space-y-4">
                <p style={{ fontFamily: 'var(--font-instrument-sans), sans-serif', fontSize: '18px' }}>
                  Let the fun begin!
                </p>
                <div className="flex gap-8 underline text-[14px]" style={{ fontFamily: 'var(--font-instrument-serif), serif' }}>
                  <a href="#">Download Rulebook</a>
                  <button 
                    onClick={handlePrintMaterials}
                    disabled={isButtonDisabled}
                    className="cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ 
                      fontFamily: 'var(--font-instrument-serif), serif',
                      fontSize: '14px',
                      textDecoration: 'underline',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                    }}
                  >
                    {getButtonText()}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative images side */}
          <div className="hidden lg:flex flex-col gap-4 flex-1 relative min-h-[600px]">
            <div className="absolute top-0 right-0 w-[315px] h-[441px] overflow-hidden">
              <Image alt="" src={imgRectangle10} width={315} height={441} className="object-cover size-full" />
              <div className="absolute inset-0 bg-white/20" />
            </div>
            <div className="absolute top-[130px] left-0 w-[250px] h-[350px] overflow-hidden">
              <Image alt="" src={imgRectangle8} width={250} height={350} className="object-cover size-full" />
              <div className="absolute inset-0 bg-white/10" />
            </div>
            <div className="absolute bottom-0 right-10 w-[221px] h-[308px] overflow-hidden">
              <Image alt="" src={imgRectangle9} width={221} height={308} className="object-cover size-full" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
