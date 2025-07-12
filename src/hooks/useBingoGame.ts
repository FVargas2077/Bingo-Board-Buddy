
"use client";

import type { Dispatch, SetStateAction} from 'react';
import { useState, useCallback, useEffect } from 'react';
import type { BingoCardType, CardStatus, WinningPattern, CustomPattern } from '@/lib/bingoUtils';
import { generateBingoCard, checkCardStatus, CARD_LIMIT, validateImportedCards, WINNING_PATTERNS } from '@/lib/bingoUtils';
import { useToast } from '@/hooks/use-toast';

export interface NearWinnerInfo {
  id: string;
  numbersToWin: number;
}
export interface UseBingoGameReturn {
  cards: BingoCardType[];
  setCards: Dispatch<SetStateAction<BingoCardType[]>>;
  calledNumbers: Set<number>;
  generateCards: (count: number) => void;
  addManualCard: (card: BingoCardType) => boolean;
  importCards: (file: File) => void;
  exportCards: () => void;
  callNumber: (number: number) => void;
  isNumberCalled: (number: number) => boolean;
  clearCalledNumbers: () => void;
  clearAllCards: () => void;
  removeCard: (cardId: string) => void;
  getCardStatus: (card: BingoCardType) => CardStatus;
  cardStatuses: Record<string, CardStatus>;
  activePattern: WinningPattern;
  setActivePattern: (pattern: WinningPattern) => void;
  nearWinners: NearWinnerInfo[];
  setCustomPattern: (pattern: CustomPattern) => void;
}

export function useBingoGame(): UseBingoGameReturn {
  const [cards, setCards] = useState<BingoCardType[]>([]);
  const [calledNumbers, setCalledNumbers] = useState<Set<number>>(new Set());
  const [cardStatuses, setCardStatuses] = useState<Record<string, CardStatus>>({});
  const [activePattern, setActivePatternState] = useState<WinningPattern>(WINNING_PATTERNS[0].value);
  const [nearWinners, setNearWinners] = useState<NearWinnerInfo[]>([]);
  const [customPattern, setCustomPatternState] = useState<CustomPattern | null>(null);
  const { toast } = useToast();

  const setActivePattern = useCallback((pattern: WinningPattern) => {
    setActivePatternState(pattern);
  }, []);

  const setCustomPattern = useCallback((pattern: CustomPattern) => {
    setCustomPatternState(pattern);
    setActivePatternState('custom');
  }, []);

  useEffect(() => {
    const newStatuses: Record<string, CardStatus> = {};
    const patternDetails = activePattern === 'custom' ? customPattern : activePattern;

    cards.forEach(card => {
      newStatuses[card.id] = checkCardStatus(card, calledNumbers, patternDetails);
    });
    setCardStatuses(newStatuses);

    // Update near winners
    const potentialWinners = cards
      .map(card => {
        const status = newStatuses[card.id] || checkCardStatus(card, calledNumbers, patternDetails);
        return {
          id: card.id,
          status: status,
        };
      })
      // Include winners (isBingo) and those close to winning (numbersToWin <= 3)
      .filter(item => item.status.isBingo || item.status.numbersToWin <= 3)
      // Sort by status: winners first, then by numbers needed (ascending)
      .sort((a, b) => {
        if (a.status.isBingo && !b.status.isBingo) return -1;
        if (!a.status.isBingo && b.status.isBingo) return 1;
        return a.status.numbersToWin - b.status.numbersToWin;
      })
      .slice(0, 3)
      .map(item => ({ id: item.id, numbersToWin: item.status.numbersToWin }));
    
    setNearWinners(potentialWinners);

  }, [cards, calledNumbers, activePattern, customPattern]);


  const generateCards = useCallback((count: number) => {
    if (cards.length + count > CARD_LIMIT) {
      toast({ title: "Error", description: `No se pueden exceder ${CARD_LIMIT} cartones. Tienes ${cards.length}, intentaste añadir ${count}.`, variant: "destructive" });
      return;
    }
    const newCards = Array.from({ length: count }, () => generateBingoCard());
    setCards(prev => [...prev, ...newCards]);
    toast({ title: "Éxito", description: `${count} nuevos cartones de bingo generados.` });
  }, [cards.length, toast]);

  const addManualCard = useCallback((card: BingoCardType): boolean => {
    if (cards.length >= CARD_LIMIT) {
      toast({ title: "Error", description: `Límite de ${CARD_LIMIT} cartones alcanzado.`, variant: "destructive" });
      return false;
    }
    setCards(prev => [...prev, card]);
    toast({ title: "Éxito", description: `Cartón manual añadido.` });
    return true;
  }, [cards.length, toast]);

  const importCards = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const validationResult = validateImportedCards(json);
        if (typeof validationResult === 'string') {
          toast({ title: "Error de Importación", description: validationResult, variant: "destructive" });
          return;
        }
        if (cards.length + validationResult.length > CARD_LIMIT) {
          toast({ title: "Error de Importación", description: `Importar estos cartones excedería el límite de ${CARD_LIMIT} cartones.`, variant: "destructive" });
          return;
        }
        setCards(prev => [...prev, ...validationResult]);
        toast({ title: "Éxito", description: `${validationResult.length} cartones importados correctamente.` });
      } catch (error) {
        toast({ title: "Error de Importación", description: "Archivo JSON inválido o estructura de datos incorrecta.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  }, [toast, cards.length]);

  const exportCards = useCallback(() => {
    if (cards.length === 0) {
      toast({ title: "Info", description: "No hay cartones para exportar.", variant: "default" });
      return;
    }
    const json = JSON.stringify(cards, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bingo_cards.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Éxito", description: "Cartones exportados correctamente." });
  }, [cards, toast]);

  const callNumber = useCallback((number: number) => {
    setCalledNumbers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(number)) {
        newSet.delete(number);
      } else {
        newSet.add(number);
      }
      return newSet;
    });
  }, []);

  const isNumberCalled = useCallback((number: number) => {
    return calledNumbers.has(number);
  }, [calledNumbers]);

  const clearCalledNumbers = useCallback(() => {
    setCalledNumbers(new Set());
    toast({ title: "Éxito", description: "Números llamados borrados." });
  }, [toast]);

  const clearAllCards = useCallback(() => {
    setCards([]);
    toast({ title: "Éxito", description: "Todos los cartones borrados." });
  }, [toast]);
  
  const removeCard = useCallback((cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
    toast({ title: "Éxito", description: "Cartón eliminado." });
  }, [toast]);

  const getCardStatus = useCallback((card: BingoCardType): CardStatus => {
    const patternDetails = activePattern === 'custom' ? customPattern : activePattern;
    return cardStatuses[card.id] || checkCardStatus(card, calledNumbers, patternDetails);
  }, [cardStatuses, calledNumbers, activePattern, customPattern]);


  return {
    cards,
    setCards,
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
  };
}
