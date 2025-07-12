
"use client";

import { useState, useMemo } from 'react';
import { useBingoGame } from '@/hooks/useBingoGame';
import { BingoCard } from '@/components/bingo/BingoCard';
import { NumberSelectionPanel } from '@/components/bingo/NumberSelectionPanel';
import { BingoControls } from '@/components/bingo/BingoControls';
import { NearWinnersDisplay } from '@/components/bingo/NearWinnersDisplay';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function BingoPage() {
  const {
    cards,
    calledNumbers,
    generateCards,
    addManualCard,
    importCards,
    exportCards,
    callNumber,
    isNumberCalled,
    clearCalledNumbers,
    clearAllCards,
    removeCard,
    getCardStatus,
    cardStatuses,
    activePattern,
    setActivePattern,
    nearWinners,
    setCustomPattern,
  } = useBingoGame();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCards = useMemo(() => {
    if (!searchTerm) {
      return cards;
    }
    return cards.filter(card => card.id.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [cards, searchTerm]);

  return (
    <div className="min-h-screen flex flex-col p-2 sm:p-4 md:p-6 lg:p-8 bg-background">
      <header className="mb-4 md:mb-6 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary tracking-tight">Bingo Board Buddy</h1>
      </header>

      <main className="flex-grow flex flex-col space-y-4">
        <BingoControls
          onGenerateCards={generateCards}
          onImportCards={importCards}
          onExportCards={exportCards}
          onClearAllCards={clearAllCards}
          onClearCalledNumbers={clearCalledNumbers}
          onManualCardCreate={addManualCard}
          cardCount={cards.length}
          activePattern={activePattern}
          onPatternChange={setActivePattern}
          onCustomPatternSave={setCustomPattern}
        />

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-1/3 lg:max-w-sm flex flex-col gap-4">
            <NumberSelectionPanel onNumberCall={callNumber} isNumberCalled={isNumberCalled} />
            <NearWinnersDisplay nearWinners={nearWinners} cardCount={cards.length} />
          </div>

          <div className="flex-grow space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por ID de cartón..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
                aria-label="Search by Card ID"
              />
            </div>
            {cards.length > 0 ? (
              <ScrollArea className="h-[60vh] lg:h-[70vh] p-1 rounded-md border bg-card/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 p-2 sm:p-4">
                  {filteredCards.map(card => (
                    <BingoCard
                      key={card.id}
                      card={card}
                      isNumberCalled={isNumberCalled}
                      status={cardStatuses[card.id] || getCardStatus(card)}
                      onRemove={removeCard}
                    />
                  ))}
                </div>
                {filteredCards.length === 0 && (
                   <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground text-lg">No se encontraron cartones con esa ID.</p>
                  </div>
                )}
              </ScrollArea>
            ) : (
              <div className="flex items-center justify-center h-[60vh] lg:h-[70vh] border rounded-md bg-card">
                <p className="text-muted-foreground text-lg px-4 text-center">No hay cartones de bingo. ¡Genera o importa algunos!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Bingo Board Buddy. ¡Juega responsablemente!</p>
      </footer>
    </div>
  );
}
