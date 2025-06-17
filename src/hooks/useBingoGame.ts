"use client";

import type { Dispatch, SetStateAction} from 'react';
import { useState, useCallback, useEffect } from 'react';
import type { BingoCardType, CardStatus } from '@/lib/bingoUtils';
import { generateBingoCard, checkCardStatus, CARD_LIMIT, validateImportedCards } from '@/lib/bingoUtils';
import { useToast } from '@/hooks/use-toast';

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
}

export function useBingoGame(): UseBingoGameReturn {
  const [cards, setCards] = useState<BingoCardType[]>([]);
  const [calledNumbers, setCalledNumbers] = useState<Set<number>>(new Set());
  const [cardStatuses, setCardStatuses] = useState<Record<string, CardStatus>>({});
  const { toast } = useToast();

  useEffect(() => {
    const newStatuses: Record<string, CardStatus> = {};
    cards.forEach(card => {
      newStatuses[card.id] = checkCardStatus(card, calledNumbers);
    });
    setCardStatuses(newStatuses);
  }, [cards, calledNumbers]);


  const generateCards = useCallback((count: number) => {
    if (cards.length + count > CARD_LIMIT) {
      toast({ title: "Error", description: `Cannot exceed ${CARD_LIMIT} cards. You have ${cards.length}, tried to add ${count}.`, variant: "destructive" });
      return;
    }
    const newCards = Array.from({ length: count }, () => generateBingoCard());
    setCards(prev => [...prev, ...newCards]);
    toast({ title: "Success", description: `${count} new bingo cards generated.` });
  }, [cards.length, toast]);

  const addManualCard = useCallback((card: BingoCardType): boolean => {
    if (cards.length >= CARD_LIMIT) {
      toast({ title: "Error", description: `Card limit of ${CARD_LIMIT} reached.`, variant: "destructive" });
      return false;
    }
    setCards(prev => [...prev, card]);
    toast({ title: "Success", description: `Manual card added.` });
    return true;
  }, [cards.length, toast]);

  const importCards = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const validationResult = validateImportedCards(json);
        if (typeof validationResult === 'string') {
          toast({ title: "Import Error", description: validationResult, variant: "destructive" });
          return;
        }
        if (cards.length + validationResult.length > CARD_LIMIT) {
          toast({ title: "Import Error", description: `Importing these cards would exceed the ${CARD_LIMIT} card limit.`, variant: "destructive" });
          return;
        }
        setCards(prev => [...prev, ...validationResult]);
        toast({ title: "Success", description: `${validationResult.length} cards imported successfully.` });
      } catch (error) {
        toast({ title: "Import Error", description: "Invalid JSON file or data structure.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  }, [toast, cards.length]);

  const exportCards = useCallback(() => {
    if (cards.length === 0) {
      toast({ title: "Info", description: "No cards to export.", variant: "default" });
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
    toast({ title: "Success", description: "Cards exported successfully." });
  }, [cards, toast]);

  const callNumber = useCallback((number: number) => {
    setCalledNumbers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(number)) {
        newSet.delete(number); // Toggle: uncall if already called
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
    toast({ title: "Success", description: "Called numbers cleared." });
  }, [toast]);

  const clearAllCards = useCallback(() => {
    setCards([]);
    toast({ title: "Success", description: "All cards cleared." });
  }, [toast]);
  
  const removeCard = useCallback((cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
    toast({ title: "Success", description: "Card removed." });
  }, [toast]);

  const getCardStatus = useCallback((card: BingoCardType): CardStatus => {
    return cardStatuses[card.id] || checkCardStatus(card, calledNumbers); // Fallback if status not yet in map
  }, [cardStatuses, calledNumbers]);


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
  };
}
