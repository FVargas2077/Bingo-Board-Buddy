
"use client";

import type { FormEventHandler } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BingoCardType} from '@/lib/bingoUtils';
import { BINGO_LETTERS } from '@/lib/bingoUtils';
import { useToast } from '@/hooks/use-toast';
import { PlusSquare } from 'lucide-react';

interface ManualCardFormProps {
  onCardCreate: (card: BingoCardType) => boolean; // Returns true if successful
}

const initialGrid = () => BINGO_LETTERS.reduce((acc, letter) => {
  acc[letter] = Array(5).fill('');
  return acc;
}, {} as Record<typeof BINGO_LETTERS[number], string[]>);


export function ManualCardForm({ onCardCreate }: ManualCardFormProps) {
  const [grid, setGrid] = useState<Record<typeof BINGO_LETTERS[number], string[]>>(initialGrid());
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (letter: typeof BINGO_LETTERS[number], index: number, value: string) => {
    // Allow only numbers or empty string
    if (!/^\d*$/.test(value)) return;
    
    const newGrid = { ...grid };
    newGrid[letter][index] = value;
    setGrid(newGrid);
  };

  const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const newCardColumns: Partial<BingoCardType['columns']> = {};
    const numbersOnCard = new Set<number>();

    try {
      for (const letter of BINGO_LETTERS) {
        const columnNumbers: (number | "FREE")[] = [];
        const letterConfig = {
          B: { min: 1, max: 15 }, I: { min: 16, max: 30 }, N: { min: 31, max: 45 },
          G: { min: 46, max: 60 }, O: { min: 61, max: 75 }
        }[letter];

        for (let i = 0; i < 5; i++) {
          if (letter === 'N' && i === 2) {
            columnNumbers.push("FREE");
            continue;
          }
          const valStr = grid[letter][i];
          if (!valStr) throw new Error(`La casilla ${letter}${i + 1} está vacía.`);
          
          const num = parseInt(valStr, 10);
          if (isNaN(num)) throw new Error(`Número inválido en ${letter}${i + 1}.`);
          if (num < letterConfig.min || num > letterConfig.max) {
            throw new Error(`Número ${num} en ${letter}${i + 1} está fuera de rango (${letterConfig.min}-${letterConfig.max}).`);
          }
          if (numbersOnCard.has(num)) throw new Error(`Número ${num} está duplicado en el cartón.`);
          
          numbersOnCard.add(num);
          columnNumbers.push(num);
        }
        newCardColumns[letter] = columnNumbers as any; // Asserting type after validation
      }

      const cardToCreate: BingoCardType = {
        id: Math.random().toString(36).substring(2, 15), // Generate simple ID
        columns: newCardColumns as BingoCardType['columns'],
      };

      if (onCardCreate(cardToCreate)) {
        setGrid(initialGrid()); // Reset form
        setIsOpen(false); // Close dialog
      }
    } catch (error: any) {
      toast({ title: "Error de Validación", description: error.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-grow"><PlusSquare /> Manual</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Cartón de Bingo Manual</DialogTitle>
          <DialogDescription>
            Rellena los números para cada casilla. La casilla "FREE" del centro es un espacio libre.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid grid-cols-5 gap-2 p-1">
          {BINGO_LETTERS.map(letter => (
            <div key={letter} className="space-y-2">
              <h3 className="text-center font-bold text-primary text-xl">{letter}</h3>
              {Array(5).fill(0).map((_, index) => {
                if (letter === 'N' && index === 2) {
                  return (
                    <div key={`${letter}-${index}`} className="h-10 flex items-center justify-center border rounded-md bg-muted text-muted-foreground">
                      FREE
                    </div>
                  );
                }
                return (
                  <div key={`${letter}-${index}`}>
                    <Label htmlFor={`${letter}-${index}`} className="sr-only">{`${letter} ${index + 1}`}</Label>
                    <Input
                      id={`${letter}-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={2}
                      value={grid[letter][index]}
                      onChange={(e) => handleInputChange(letter, index, e.target.value)}
                      className="w-full text-center h-10"
                      required
                    />
                  </div>
                );
              })}
            </div>
          ))}
          <DialogFooter className="col-span-5 mt-4">
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
            <Button type="submit">Crear Cartón</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
