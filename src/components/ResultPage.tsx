/**
 * Result Page component assembly (8:235)
 */

'use client';

import { useEffect, useState } from 'react';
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

interface ExpansionResult {
  title: string;
  description: string;
  game: string;
  cards: ExpansionCard[];
  changes: string[];
  tags: string[];
}

export default function ResultPage() {
  const [expansionData, setExpansionData] = useState<ExpansionResult | null>(null);

  useEffect(() => {
    // Get expansion result from sessionStorage
    const resultStr = sessionStorage.getItem('expansionResult');
    if (resultStr) {
      try {
        const result = JSON.parse(resultStr);
        setExpansionData(result);
      } catch (error) {
        console.error('Error parsing expansion result:', error);
      }
    }
  }, []);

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
                    What’s included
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
                  <a href="#">Print Materials</a>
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
