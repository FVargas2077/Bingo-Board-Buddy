
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Brush } from 'lucide-react';
import type { CustomPattern } from '@/lib/bingoUtils';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface CustomPatternFormProps {
  onPatternSave: (pattern: CustomPattern) => void;
}

const initialGrid = () => Array(5).fill(null).map(() => Array(5).fill(false));

export function CustomPatternForm({ onPatternSave }: CustomPatternFormProps) {
  const [grid, setGrid] = useState<boolean[][]>(initialGrid());
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleCellClick = (rowIndex: number, colIndex: number) => {
    // N(2,2) is the free space and always included for pattern checks
    if (rowIndex === 2 && colIndex === 2) return; 

    const newGrid = grid.map(row => [...row]);
    newGrid[rowIndex][colIndex] = !newGrid[rowIndex][colIndex];
    setGrid(newGrid);
  };

  const handleSave = () => {
    const selectedCells: [number, number][] = [];
    grid.forEach((row, rowIndex) => {
      row.forEach((isSelected, colIndex) => {
        if (isSelected) {
          selectedCells.push([rowIndex, colIndex]);
        }
      });
    });

    if (selectedCells.length === 0) {
      toast({
        title: 'Patrón Vacío',
        description: 'Por favor selecciona al menos una casilla para guardar el patrón.',
        variant: 'destructive',
      });
      return;
    }

    // Add the free space automatically if not already part of the logic
    if (!selectedCells.some(([r,c]) => r === 2 && c === 2)) {
      selectedCells.push([2,2]);
    }

    onPatternSave(selectedCells);
    setIsOpen(false);
    toast({
      title: 'Patrón Guardado',
      description: 'El patrón personalizado ha sido guardado y activado.',
    });
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
        setGrid(initialGrid()); // Reset grid on close
    }
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" title="Patrón Personalizado">
          <Brush className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Crear Patrón Personalizado</DialogTitle>
          <DialogDescription>
            Haz clic en las casillas para crear tu patrón de victoria. La casilla "FREE" del centro se incluye automáticamente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-5 gap-2 p-4">
          {Array.from({ length: 25 }).map((_, index) => {
            const rowIndex = Math.floor(index / 5);
            const colIndex = index % 5;
            const isFreeSpace = rowIndex === 2 && colIndex === 2;

            return (
              <button
                key={index}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                className={cn(
                  "aspect-square flex items-center justify-center border rounded-md transition-colors",
                  isFreeSpace ? "bg-muted text-muted-foreground cursor-not-allowed" : "hover:bg-accent/50",
                  grid[rowIndex][colIndex] ? "bg-primary text-primary-foreground" : "bg-card"
                )}
                aria-pressed={grid[rowIndex][colIndex]}
                disabled={isFreeSpace}
              >
                {isFreeSpace ? 'FREE' : ''}
              </button>
            );
          })}
        </div>
        <DialogFooter>
          <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="button" onClick={handleSave}>Guardar Patrón</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
