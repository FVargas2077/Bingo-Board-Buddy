"use client";

import type { ChangeEvent} from 'react';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dice3, Import, FileUp, Trash2, Eraser, Settings2 } from 'lucide-react';
import { ManualCardForm } from './ManualCardForm';
import type { BingoCardType } from '@/lib/bingoUtils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


interface BingoControlsProps {
  onGenerateCards: (count: number) => void;
  onImportCards: (file: File) => void;
  onExportCards: () => void;
  onClearAllCards: () => void;
  onClearCalledNumbers: () => void;
  onManualCardCreate: (card: BingoCardType) => boolean;
  cardCount: number;
}

export function BingoControls({
  onGenerateCards,
  onImportCards,
  onExportCards,
  onClearAllCards,
  onClearCalledNumbers,
  onManualCardCreate,
  cardCount
}: BingoControlsProps) {
  const [generateCount, setGenerateCount] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateClick = () => {
    if (generateCount > 0) {
      onGenerateCards(generateCount);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportCards(file);
      event.target.value = ''; // Reset file input
    }
  };

  return (
    <Card className="shadow-md mb-6">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="controls">
          <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:no-underline">
            <div className="flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-primary" />
              Game Controls (Cards: {cardCount})
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <Label htmlFor="generate-count">Cards to Generate (1-40)</Label>
                <Input
                  id="generate-count"
                  type="number"
                  min="1"
                  max="40"
                  value={generateCount}
                  onChange={(e) => setGenerateCount(Math.max(1, Math.min(40, parseInt(e.target.value, 10) || 1)))}
                />
              </div>
              <Button onClick={handleGenerateClick}><Dice3 className="mr-2" /> Generate Cards</Button>
              
              <ManualCardForm onCardCreate={onManualCardCreate} />

              <Button onClick={handleImportClick} variant="outline"><Import className="mr-2" /> Import JSON</Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />

              <Button onClick={onExportCards} variant="outline"><FileUp className="mr-2" /> Export JSON</Button>
              <Button onClick={onClearCalledNumbers} variant="secondary"><Eraser className="mr-2" /> Clear Called</Button>
              <Button onClick={onClearAllCards} variant="destructive"><Trash2 className="mr-2" /> Clear All Cards</Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
