"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BINGO_LETTERS } from '@/lib/bingoUtils';
import { cn } from '@/lib/utils';

interface NumberSelectionPanelProps {
  onNumberCall: (number: number) => void;
  isNumberCalled: (number: number) => boolean;
}

const numbersByLetter: Record<typeof BINGO_LETTERS[number], number[]> = {
  B: Array.from({ length: 15 }, (_, i) => i + 1),
  I: Array.from({ length: 15 }, (_, i) => i + 16),
  N: Array.from({ length: 15 }, (_, i) => i + 31),
  G: Array.from({ length: 15 }, (_, i) => i + 46),
  O: Array.from({ length: 15 }, (_, i) => i + 61),
};

export function NumberSelectionPanel({ onNumberCall, isNumberCalled }: NumberSelectionPanelProps) {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-center text-xl">Call Numbers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {BINGO_LETTERS.map((letter) => (
          <div key={letter} className="space-y-1">
            <h3 className="text-2xl font-bold text-primary text-center">{letter}</h3>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15 gap-1.5">
              {numbersByLetter[letter].map((number) => (
                <Button
                  key={number}
                  variant={isNumberCalled(number) ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    "aspect-square h-auto text-xs sm:text-sm transition-all duration-200",
                    isNumberCalled(number) ? "bg-accent text-accent-foreground" : "bg-card hover:bg-secondary"
                  )}
                  onClick={() => onNumberCall(number)}
                  aria-pressed={isNumberCalled(number)}
                  aria-label={`Call number ${number}`}
                >
                  {number}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
