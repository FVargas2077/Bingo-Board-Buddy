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
    const numValue = isFree ? 0 : numberOrFree; // Use 0 for FREE for isNumberCalled if it expects number
    const called = isFree || isNumberCalled(numValue);

    return (
      <div
        key={`${colIndex}-${rowIndex}`}
        className={cn(
          "aspect-square flex items-center justify-center border text-sm md:text-base lg:text-lg font-medium rounded-md transition-all duration-200",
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
      <CardHeader className="p-3 md:p-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-sm md:text-base truncate" title={`Card ID: ${card.id}`}>
            ID: {card.id.substring(0, 8)}
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onRemove(card.id)} aria-label="Remove card">
            <Trash2 size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-2 md:p-3">
        <div className="grid grid-cols-5 gap-1 md:gap-1.5">
          {BINGO_LETTERS.map((letter, colIndex) => (
            <div key={letter} className="flex items-center justify-center text-primary font-bold text-lg md:text-xl h-8 md:h-10">
              {letter}
            </div>
          ))}
          {Array.from({ length: 5 }).map((_, rowIndex) =>
            BINGO_LETTERS.map((_, colIndex) => renderCell(rowIndex, colIndex))
          )}
        </div>
      </CardContent>
      <CardFooter className="p-3 md:p-4 text-xs md:text-sm font-semibold min-h-[40px] flex items-center justify-center">
        {status.isBingo ? (
          <span className="text-green-500 animate-pulse">BINGO! ({status.winningLines.join(', ')})</span>
        ) : status.numbersToWin <= 3 ? (
          <span className="text-orange-500">{status.numbersToWin} to win!</span>
        ) : (
          <span className="text-muted-foreground">Playing...</span>
        )}
      </CardFooter>
    </Card>
  );
}
