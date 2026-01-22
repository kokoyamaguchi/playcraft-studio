/**
 * Create Expansion Page component assembly (1:2)
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from './Navigation';
import Dropdown from './Dropdown';
import MultiSelectDropdown from './MultiSelectDropdown';
import TextInput from './TextInput';
import Button from './Button';

const BOARD_GAMES = [
  { value: 'Machi Koro', label: 'Machi Koro' },
  { value: 'Exploding Kittens', label: 'Exploding Kittens' },
];

const EXPANSION_MODES = [
  { value: 'Add Content', label: 'Add Content' },
  { value: 'Modify Rules', label: 'Modify Rules' },
  { value: 'Add Variants', label: 'Add Variants' },
];

const EXPANSION_GOALS = [
  { value: 'More Strategy', label: 'More Strategy' },
  { value: 'Faster Play', label: 'Faster Play' },
  { value: 'More Balanced', label: 'More Balanced' },
  { value: 'Kid Friendly', label: 'Kid Friendly' },
  { value: 'More Replayability', label: 'More Replayability' },
  { value: 'Easier to Learn', label: 'Easier to Learn' },
];

const CARD_COUNTS = [
  { value: 'Auto', label: 'Auto' },
  { value: '3', label: '3' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
  { value: '20', label: '20' },
];

const PLAYER_COUNTS = [
  { value: 'Auto', label: 'Auto' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '2-4', label: '2-4' },
  { value: '2-6', label: '2-6' },
];

export default function CreateExpansionPage() {
  const router = useRouter();
  const [boardGame, setBoardGame] = useState<string>('');
  const [expansionName, setExpansionName] = useState<string>('');
  const [expansionMode, setExpansionMode] = useState<string>('');
  const [goals, setGoals] = useState<string[]>([]);
  const [cardCount, setCardCount] = useState<string>('Auto');
  const [playerCount, setPlayerCount] = useState<string>('Auto');

  const handleGenerate = () => {
    if (!boardGame || !expansionMode) {
      alert('Please select a board game and expansion mode');
      return;
    }

    const expansionData = {
      boardGame,
      expansionName,
      expansionMode,
      goals: goals.join(', '),
      cardCount: cardCount === 'Auto' ? 'Auto' : parseInt(cardCount, 10),
      playerCount
    };

    // Store in sessionStorage to pass to designing page
    sessionStorage.setItem('expansionData', JSON.stringify(expansionData));
    router.push('/designing');
  };

  return (
    <div 
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--token-alias-color-background-base)' }}
    >
      <Navigation />
      
      <main className="max-w-[1348px] mx-auto mt-[49px] px-4 pb-24">
        <div className="bg-white rounded-[24px] p-8 lg:p-12 shadow-sm">
          <h1 
            className="mb-12"
            style={{ 
              fontFamily: 'var(--font-instrument-serif), serif',
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 'var(--font-weight-regular)',
              color: 'var(--color-text-primary)',
            }}
          >
            Create an <span className="italic">expansion</span> pack
          </h1>
          
          <div className="flex flex-col gap-16">
            {/* Board Game Section */}
            <section className="max-w-[513px]">
              <h2 
                className="mb-4 italic"
                style={{ 
                  fontFamily: 'var(--font-instrument-serif), serif',
                  fontSize: 'var(--font-size-2xl)',
                  fontWeight: 'var(--font-weight-regular)',
                  color: 'var(--color-text-primary)',
                }}
              >
                Board Game
              </h2>
              <Dropdown 
                label="" 
                description="Select a board game to get started. We’ll use its rules and tone to design your expansion pack."
                placeholder="Select Board Game"
                options={BOARD_GAMES}
                value={boardGame}
                onChange={setBoardGame}
              />
            </section>
            
            {/* Expansion Details Section */}
            <section className="flex flex-col gap-8">
              <h2 
                className="italic"
                style={{ 
                  fontFamily: 'var(--font-instrument-serif), serif',
                  fontSize: 'var(--font-size-2xl)',
                  fontWeight: 'var(--font-weight-regular)',
                  color: 'var(--color-text-primary)',
                }}
              >
                Expansion Details
              </h2>
              
              <div className="flex flex-col gap-12">
                <Dropdown 
                  className="max-w-[347px]"
                  label="Expansion Mode"
                  description="Choose how you want this expansion pack to change the game."
                  placeholder="Select an Expansion Mode"
                  options={EXPANSION_MODES}
                  value={expansionMode}
                  onChange={setExpansionMode}
                />
                
                <MultiSelectDropdown 
                  className="max-w-[538px]"
                  label="Expansion Goals"
                  description="Select up to 2 goals for this expansion pack."
                  placeholder="Add more strategy, speed up play, make it friendlier for kids…"
                  options={EXPANSION_GOALS}
                  value={goals}
                  onChange={setGoals}
                  maxSelections={2}
                />
                
                <div className="flex flex-wrap gap-12 lg:gap-24">
                  <Dropdown 
                    className="w-[283px]"
                    label="New Cards"
                    description="Number of cards generated for this expansion pack."
                    placeholder="Auto"
                    options={CARD_COUNTS}
                    value={cardCount}
                    onChange={setCardCount}
                  />
                  <Dropdown 
                    className="w-[281px]"
                    label="Player Count"
                    description="Number of players this expansion pack is meant for."
                    placeholder="Auto"
                    options={PLAYER_COUNTS}
                    value={playerCount}
                    onChange={setPlayerCount}
                  />
                </div>
              </div>
            </section>
            
            <div className="pt-8">
              <Button onClick={handleGenerate} className="w-full lg:w-auto px-12 py-4">
                Generate Expansion Pack →
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
