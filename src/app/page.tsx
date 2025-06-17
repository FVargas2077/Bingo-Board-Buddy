
"use client";

import { useBingoGame } from '@/hooks/useBingoGame';
import { BingoCard } from '@/components/bingo/BingoCard';
import { NumberSelectionPanel } from '@/components/bingo/NumberSelectionPanel';
import { BingoControls } from '@/components/bingo/BingoControls';
import { NearWinnersDisplay } from '@/components/bingo/NearWinnersDisplay';
import { ScrollArea } from '@/components/ui/scroll-area';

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
    nearWinners
  } = useBingoGame();

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
      <header className="mb-6 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-primary font-headline">Bingo Board Buddy</h1>
      </header>

      <main className="flex-grow space-y-6">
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
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <NumberSelectionPanel onNumberCall={callNumber} isNumberCalled={isNumberCalled} />
            <NearWinnersDisplay nearWinners={nearWinners} cardCount={cards.length} />
          </div>

          <div className="lg:col-span-2">
            {cards.length > 0 ? (
              <ScrollArea className="h-[60vh] md:h-[70vh] p-1 rounded-md border">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 p-4">
                  {cards.map(card => (
                    <BingoCard
                      key={card.id}
                      card={card}
                      isNumberCalled={isNumberCalled}
                      status={cardStatuses[card.id] || getCardStatus(card)}
                      onRemove={removeCard}
                    />
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex items-center justify-center h-[60vh] md:h-[70vh] border rounded-md bg-card">
                <p className="text-muted-foreground text-lg">No hay cartones de bingo. ¡Genera o importa algunos!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Bingo Board Buddy. ¡Juega responsablemente!</p>
      </footer>
    </div>
  );
}
