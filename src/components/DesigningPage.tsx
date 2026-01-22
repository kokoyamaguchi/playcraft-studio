/**
 * Designing Page component assembly (8:233)
 */

'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from './Navigation';
import Link from 'next/link';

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
        
        // Normalize input data for comparison (to handle goals as string or array)
        const normalizedInputData = {
          boardGame: expansionData.boardGame,
          expansionMode: expansionData.expansionMode,
          goals: typeof expansionData.goals === 'string' 
            ? expansionData.goals 
            : (Array.isArray(expansionData.goals) ? expansionData.goals.join(', ') : ''),
          cardCount: expansionData.cardCount,
          playerCount: expansionData.playerCount,
        };
        
        // Check if an expansion with the same prompt already exists
        const storedExpansions = JSON.parse(localStorage.getItem('expansions') || '[]');
        const existingExpansionIndex = storedExpansions.findIndex((exp: { inputData?: typeof normalizedInputData }) => {
          if (!exp.inputData) return false;
          return (
            exp.inputData.boardGame === normalizedInputData.boardGame &&
            exp.inputData.expansionMode === normalizedInputData.expansionMode &&
            exp.inputData.goals === normalizedInputData.goals &&
            exp.inputData.cardCount === normalizedInputData.cardCount &&
            exp.inputData.playerCount === normalizedInputData.playerCount
          );
        });
        
        let expansionId: string;
        
        if (existingExpansionIndex !== -1) {
          // Update existing expansion
          const existingExpansion = storedExpansions[existingExpansionIndex];
          expansionId = existingExpansion.id;
          
          storedExpansions[existingExpansionIndex] = {
            ...existingExpansion,
            ...result,
            updatedAt: new Date().toISOString(),
            inputData: normalizedInputData,
          };
        } else {
          // Create new expansion
          expansionId = `expansion-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          
          const expansionToStore = {
            id: expansionId,
            ...result,
            createdAt: new Date().toISOString(),
            inputData: normalizedInputData,
          };
          
          storedExpansions.push(expansionToStore);
        }
        
        // Store result in sessionStorage for result page (for immediate redirect)
        sessionStorage.setItem('expansionResult', JSON.stringify(result));
        
        // Update localStorage
        localStorage.setItem('expansions', JSON.stringify(storedExpansions));
        
        setIsGenerating(false);
        
        // Redirect to result page with ID after a short delay
        setTimeout(() => {
          router.push(`/result?id=${expansionId}`);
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
