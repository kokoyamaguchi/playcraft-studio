/**
 * Library Page component assembly (9:296)
 */

import Navigation from './Navigation';
import ExpansionCard from './ExpansionCard';
import Button from './Button';

export default function LibraryPage() {
  const games = [
    {
      name: 'Machi Koro',
      expansions: [
        { title: 'Fast-Paced Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
        { title: 'Brain Food Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
        { title: 'Multi-Player Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
        { title: 'Balanced Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook', href: '/result' },
      ]
    },
    {
      name: 'Exploding Kittens',
      expansions: [
        { title: 'Zombie Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
        { title: 'Single-Player Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
        { title: 'Party Expansion', tags: ['Add Content', 'More Strategy, Faster Play', '2-6 players'], description: '15 cards, 1 board, & rulebook' },
      ]
    }
  ];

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
          {games.map((game, idx) => (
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
                    key={exp.title}
                    title={exp.title}
                    tags={exp.tags}
                    description={exp.description}
                    href={exp.href}
                  />
                ))}
                {idx === 1 && (
                  <div className="bg-[#cbcbcb] p-1 rounded-full flex items-center justify-center self-center cursor-pointer hover:bg-gray-300">
                    <div className="bg-[#575757] w-8 h-8 rounded-full flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 0V12M0 6H12" stroke="#fefefe" strokeWidth="2"/>
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
