/**
 * Library Page component assembly (9:296)
 */

'use client';

import { useEffect, useState } from 'react';
import Navigation from './Navigation';
import ExpansionCard from './ExpansionCard';
import Button from './Button';

interface StoredExpansion {
  id: string;
  title: string;
  description: string;
  game: string;
  cards: Array<{ name: string; description: string }>;
  changes: string[];
  tags: string[];
  createdAt: string;
  inputData?: {
    boardGame?: string;
    expansionMode?: string;
    goals?: string;
    cardCount?: string | number;
    playerCount?: string;
  };
}

export default function LibraryPage() {
  const [games, setGames] = useState<Array<{ name: string; expansions: Array<{ id: string; title: string; tags: string[]; description: string; href: string }> }>>([]);

  useEffect(() => {
    // Read expansions from localStorage
    const storedExpansionsStr = localStorage.getItem('expansions');
    if (!storedExpansionsStr) {
      setGames([]);
      return;
    }

    try {
      const storedExpansions: StoredExpansion[] = JSON.parse(storedExpansionsStr);
      
      // Group expansions by game
      const gamesMap = new Map<string, StoredExpansion[]>();
      
      storedExpansions.forEach(expansion => {
        const gameName = expansion.game || 'Unknown Game';
        if (!gamesMap.has(gameName)) {
          gamesMap.set(gameName, []);
        }
        gamesMap.get(gameName)!.push(expansion);
      });

      // Convert to array format and sort by creation date (newest first)
      const gamesArray = Array.from(gamesMap.entries()).map(([gameName, expansions]) => {
        const sortedExpansions = expansions.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return {
          name: gameName,
          expansions: sortedExpansions.map(exp => {
            const cardCount = exp.cards?.length || 0;
            const description = `${cardCount} ${cardCount === 1 ? 'card' : 'cards'}, 1 board, & rulebook`;
            
            return {
              id: exp.id,
              title: exp.title,
              tags: exp.tags || [],
              description,
              href: `/result?id=${exp.id}`,
            };
          }),
        };
      });

      setGames(gamesArray);
    } catch (error) {
      console.error('Error parsing stored expansions:', error);
      setGames([]);
    }
  }, []);

  return (
    <div 
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--token-alias-color-background-base)' }}
    >
      <Navigation />
      
      <main className="max-w-[1512px] mx-auto pt-12 pb-24 relative">
        <div className="flex justify-between items-center px-[82px] mb-8">
          <h1 
            style={{ 
              fontFamily: 'var(--font-dm-sans), sans-serif',
              fontSize: '40px',
              fontWeight: 'bold',
              letterSpacing: '2px',
            }}
          >
            Your Library
          </h1>
          <Button href="/create" variant="primary" className="px-6 py-2">
            Create New
          </Button>
        </div>

        <div className="flex flex-col">
          {games.length === 0 ? (
            <div className="px-[82px] py-[24px] text-center">
              <p style={{ fontFamily: 'var(--font-instrument-sans), sans-serif', fontSize: '18px', color: 'var(--color-text-primary)' }}>
                No expansions yet. Create your first expansion pack!
              </p>
            </div>
          ) : (
            games.map((game, idx) => (
              <div 
                key={game.name}
                className={`px-[82px] py-[24px] flex flex-col gap-6 ${idx % 2 === 0 ? 'bg-[#ebebeb]' : ''}`}
              >
                <h2 
                  style={{ 
                    fontFamily: 'var(--font-instrument-sans), sans-serif',
                    fontSize: '24px',
                    fontWeight: 'medium',
                    letterSpacing: '1.2px',
                  }}
                >
                  {game.name}
                </h2>
                <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                  {game.expansions.map(exp => (
                    <ExpansionCard 
                      key={exp.id}
                      title={exp.title}
                      tags={exp.tags}
                      description={exp.description}
                      href={exp.href}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
