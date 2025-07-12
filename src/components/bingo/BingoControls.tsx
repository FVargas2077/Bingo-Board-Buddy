
"use client";

import type { ChangeEvent} from 'react';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dice3, Import, FileUp, Trash2, Eraser, Settings2, Brush, PlusSquare } from 'lucide-react';
import { ManualCardForm } from './ManualCardForm';
import { CustomPatternForm } from './CustomPatternForm';
import type { BingoCardType, WinningPattern, CustomPattern } from '@/lib/bingoUtils';
import { WINNING_PATTERNS } from '@/lib/bingoUtils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface BingoControlsProps {
  onGenerateCards: (count: number) => void;
  onImportCards: (file: File) => void;
  onExportCards: () => void;
  onClearAllCards: () => void;
  onClearCalledNumbers: () => void;
  onManualCardCreate: (card: BingoCardType) => boolean;
  cardCount: number;
  activePattern: WinningPattern;
  onPatternChange: (pattern: WinningPattern) => void;
  onCustomPatternSave: (pattern: CustomPattern) => void;
}

export function BingoControls({
  onGenerateCards,
  onImportCards,
  onExportCards,
  onClearAllCards,
  onClearCalledNumbers,
  onManualCardCreate,
  cardCount,
  activePattern,
  onPatternChange,
  onCustomPatternSave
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
      event.target.value = ''; 
    }
  };

  return (
    <Card className="shadow-md">
      <Accordion type="single" collapsible className="w-full" defaultValue="controls">
        <AccordionItem value="controls">
          <AccordionTrigger className="px-4 py-3 sm:px-6 sm:py-4 text-base sm:text-lg font-semibold hover:no-underline">
            <div className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              Controles (Cartones: {cardCount})
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 sm:px-6 pb-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
              
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label htmlFor="generate-count">Nuevos Cartones (1-40)</Label>
                <div className="flex gap-2">
                  <Input
                    id="generate-count"
                    type="number"
                    min="1"
                    max="40"
                    value={generateCount}
                    onChange={(e) => setGenerateCount(Math.max(1, Math.min(40, parseInt(e.target.value, 10) || 1)))}
                    className="w-20"
                  />
                  <Button onClick={handleGenerateClick} className="flex-grow"><Dice3 /> Generar</Button>
                </div>
              </div>

              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>Añadir / Cargar</Label>
                <div className="flex gap-2">
                  <ManualCardForm onCardCreate={onManualCardCreate} />
                  <Button onClick={handleImportClick} variant="outline" className="flex-grow"><Import /> Importar</Button>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
                </div>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="winning-pattern">Patrón de Victoria</Label>
                <div className="flex gap-2">
                  <Select value={activePattern} onValueChange={(value) => onPatternChange(value as WinningPattern)}>
                    <SelectTrigger id="winning-pattern" className="w-full">
                      <SelectValue placeholder="Seleccionar patrón" />
                    </SelectTrigger>
                    <SelectContent>
                      {WINNING_PATTERNS.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <CustomPatternForm onPatternSave={onCustomPatternSave} />
                </div>
              </div>
              
              <Button onClick={onExportCards} variant="outline"><FileUp className="mr-2" /> Exportar JSON</Button>
              <Button onClick={onClearCalledNumbers} variant="secondary"><Eraser className="mr-2" /> Borrar Marcados</Button>
              <Button onClick={onClearAllCards} variant="destructive"><Trash2 className="mr-2" /> Borrar Todos</Button>
              
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
