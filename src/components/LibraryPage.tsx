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
  created_at: string;
  input_data?: {
    boardGame?: string;
    expansionMode?: string;
    goals?: string;
    cardCount?: string | number;
    playerCount?: string;
  };
}

export default function LibraryPage() {
  const [games, setGames] = useState<Array<{ name: string; expansions: Array<{ id: string; title: string; tags: string[]; description: string; href: string }> }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch expansions from the API (Neon database) with localStorage fallback
    const fetchGenerations = async () => {
      let generations: StoredExpansion[] = [];
      
      // Try to fetch from API first
      try {
        const response = await fetch('/api/generations');
        if (response.ok) {
          const data = await response.json();
          generations = data.generations || [];
        }
      } catch (error) {
        console.error('Error fetching generations from API:', error);
      }
      
      // If no generations from API, fallback to localStorage
      if (generations.length === 0) {
        try {
          const storedExpansionsStr = localStorage.getItem('expansions');
          if (storedExpansionsStr) {
            const localExpansions = JSON.parse(storedExpansionsStr);
            // Normalize field names (localStorage uses createdAt, API uses created_at)
            generations = localExpansions.map((exp: StoredExpansion & { createdAt?: string }) => ({
              ...exp,
              created_at: exp.created_at || exp.createdAt || new Date().toISOString(),
            }));
          }
        } catch (localError) {
          console.error('Error reading from localStorage:', localError);
        }
      }
      
      // Group expansions by game
      const gamesMap = new Map<string, StoredExpansion[]>();
      
      generations.forEach(expansion => {
        const gameName = expansion.game || 'Unknown Game';
        if (!gamesMap.has(gameName)) {
          gamesMap.set(gameName, []);
        }
        gamesMap.get(gameName)!.push(expansion);
      });

      // Convert to array format and sort by creation date (newest first)
      const gamesArray = Array.from(gamesMap.entries()).map(([gameName, expansions]) => {
        const sortedExpansions = expansions.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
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
      setLoading(false);
    };

    fetchGenerations();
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
          {loading ? (
            <div className="px-[82px] py-[24px] text-center">
              <p style={{ fontFamily: 'var(--font-instrument-sans), sans-serif', fontSize: '18px', color: 'var(--color-text-primary)' }}>
                Loading your expansions...
              </p>
            </div>
          ) : games.length === 0 ? (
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
