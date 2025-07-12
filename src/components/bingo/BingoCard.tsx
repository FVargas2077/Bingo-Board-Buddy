
"use client";

import type { BingoCardType, CardStatus } from '@/lib/bingoUtils';
import { BINGO_LETTERS, getNumberFromCard } from '@/lib/bingoUtils';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Trash2 } from 'lucide-react';

interface BingoCardProps {
  card: BingoCardType;
  isNumberCalled: (number: number) => boolean;
  status: CardStatus;
  onRemove: (cardId: string) => void;
}

export function BingoCard({ card, isNumberCalled, status, onRemove }: BingoCardProps) {
  const renderCell = (rowIndex: number, colIndex: number) => {
    const numberOrFree = getNumberFromCard(card, rowIndex, colIndex);
    const isFree = numberOrFree === "FREE";
    const numValue = isFree ? 0 : numberOrFree;
    const called = isFree || isNumberCalled(numValue);

    return (
      <div
        key={`${colIndex}-${rowIndex}`}
        className={cn(
          "aspect-square flex items-center justify-center border text-xs sm:text-sm md:text-base font-medium rounded-md transition-all duration-200",
          called ? "bg-accent text-accent-foreground shadow-lg scale-105" : "bg-card",
          isFree ? "font-bold" : ""
        )}
        aria-label={isFree ? "Free Space" : `Number ${numberOrFree}`}
        aria-selected={called}
      >
        {isFree ? "FREE" : numberOrFree}
      </div>
    );
  };

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-2 md:p-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xs sm:text-sm truncate" title={`Card ID: ${card.id}`}>
            ID: {card.id.substring(0, 8)}
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-6 w-6 sm:h-7 sm:w-7 text-muted-foreground hover:text-destructive" onClick={() => onRemove(card.id)} aria-label="Remove card">
            <Trash2 size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-1.5 md:p-2">
        <div className="grid grid-cols-5 gap-1">
          {BINGO_LETTERS.map((letter, colIndex) => (
            <div key={letter} className="flex items-center justify-center text-primary font-bold text-base md:text-lg h-6 md:h-8">
              {letter}
            </div>
          ))}
          {Array.from({ length: 5 }).map((_, rowIndex) =>
            BINGO_LETTERS.map((_, colIndex) => renderCell(rowIndex, colIndex))
          )}
        </div>
      </CardContent>
      <CardFooter className="p-2 md:p-3 text-xs md:text-sm font-semibold min-h-[36px] flex items-center justify-center text-center">
        {status.isBingo ? (
          <span className="text-green-500 animate-pulse">¡BINGO! ({status.winningLines.join(', ')})</span>
        ) : status.numbersToWin <= 5 ? (
          <span className="text-orange-500">{status.numbersToWin} para ganar</span>
        ) : (
          <span className="text-muted-foreground">En juego...</span>
        )}
      </CardFooter>
    </Card>
  );
}
