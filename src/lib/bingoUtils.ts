
export interface BingoCardType {
  id: string;
  columns: {
    B: number[];
    I: number[];
    N: (number | "FREE")[];
    G: number[];
    O: number[];
  };
}

export const BINGO_LETTERS = ["B", "I", "N", "G", "O"] as const;
export const CARD_LIMIT = 40;
const NUMBERS_PER_LETTER: Record<typeof BINGO_LETTERS[number], { min: number; max: number; count: number }> = {
  B: { min: 1, max: 15, count: 5 },
  I: { min: 16, max: 30, count: 5 },
  N: { min: 31, max: 45, count: 4 }, // 4 numbers + 1 FREE space
  G: { min: 46, max: 60, count: 5 },
  O: { min: 61, max: 75, count: 5 },
};

export type WinningPattern = 'standard' | 'e_shape' | 'i_shape' | 's_shape' | 'full_card' | 'custom';
export type CustomPattern = Array<[number, number]>; // Array of [row, col] coordinates

export const WINNING_PATTERNS: { value: WinningPattern; label: string }[] = [
  { value: 'standard', label: 'Estándar (Línea/Diagonal)' },
  { value: 'e_shape', label: 'Forma E' },
  { value: 'i_shape', label: 'Forma I (Cualquier Columna)' },
  { value: 's_shape', label: 'Forma S' },
  { value: 'full_card', label: 'Cartón Lleno' },
  { value: 'custom', label: 'Personalizado' },
];

function generateUniqueId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function getRandomNumbersInRange(count: number, min: number, max: number): number[] {
  const numbers = new Set<number>();
  while (numbers.size < count) {
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    numbers.add(randomNumber);
  }
  return Array.from(numbers);
}

export function generateBingoCard(): BingoCardType {
  const card: BingoCardType = {
    id: generateUniqueId(),
    columns: {
      B: getRandomNumbersInRange(NUMBERS_PER_LETTER.B.count, NUMBERS_PER_LETTER.B.min, NUMBERS_PER_LETTER.B.max),
      I: getRandomNumbersInRange(NUMBERS_PER_LETTER.I.count, NUMBERS_PER_LETTER.I.min, NUMBERS_PER_LETTER.I.max),
      N: [], 
      G: getRandomNumbersInRange(NUMBERS_PER_LETTER.G.count, NUMBERS_PER_LETTER.G.min, NUMBERS_PER_LETTER.G.max),
      O: getRandomNumbersInRange(NUMBERS_PER_LETTER.O.count, NUMBERS_PER_LETTER.O.min, NUMBERS_PER_LETTER.O.max),
    },
  };

  const nNumbers = getRandomNumbersInRange(NUMBERS_PER_LETTER.N.count, NUMBERS_PER_LETTER.N.min, NUMBERS_PER_LETTER.N.max);
  card.columns.N = [nNumbers[0], nNumbers[1], "FREE", nNumbers[2], nNumbers[3]];

  return card;
}

export function getNumberFromCard(card: BingoCardType, rowIndex: number, colIndex: number): number | "FREE" {
  const letter = BINGO_LETTERS[colIndex];
  return card.columns[letter][rowIndex];
}

export interface CardStatus {
  isBingo: boolean;
  numbersToWin: number;
  winningLines: string[];
}

// Helper to check a specific set of cells for a pattern
function checkPatternCells(
  cellCoordinates: Array<[number, number]>,
  card: BingoCardType,
  calledNumbers: Set<number>
): { calledCount: number; needed: number } {
  let calledCount = 0;
  if (!cellCoordinates || cellCoordinates.length === 0) return { calledCount: 0, needed: 0 };

  for (const [row, col] of cellCoordinates) {
    const num = getNumberFromCard(card, row, col);
    if (num === "FREE" || (typeof num === 'number' && calledNumbers.has(num))) {
      calledCount++;
    }
  }
  return { calledCount, needed: cellCoordinates.length - calledCount };
}

// Define cell coordinates for patterns
const E_SHAPE_CELLS: Array<[number, number]> = [
  // B-column
  [0,0], [1,0], [2,0], [3,0], [4,0],
  // Rest of Row 1 (excluding B1)
  [0,1], [0,2], [0,3], [0,4],
  // Rest of Row 3 (excluding B3, N3 is FREE at [2,2])
  [2,1], [2,2], [2,3], [2,4],
  // Rest of Row 5 (excluding B5)
  [4,1], [4,2], [4,3], [4,4],
]; // 5 + 4 + 4 + 4 = 17 cells

const S_SHAPE_CELLS: Array<[number, number]> = [
  // Row 1
  [0,0], [0,1], [0,2], [0,3], [0,4],
  // B2
  [1,0],
  // Row 3 (N3 is FREE at [2,2])
  [2,0], [2,1], [2,2], [2,3], [2,4],
  // O4
  [3,4],
  // Row 5
  [4,0], [4,1], [4,2], [4,3], [4,4],
]; // 5 + 1 + 5 + 1 + 5 = 17 cells

const FULL_CARD_CELLS: Array<[number, number]> = [];
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 5; c++) {
    FULL_CARD_CELLS.push([r, c]);
  }
} // 25 cells including FREE

export function checkCardStatus(card: BingoCardType, calledNumbers: Set<number>, pattern: WinningPattern | CustomPattern | null): CardStatus {
  let isBingo = false;
  let minNumbersToWin = Infinity;
  const winningLinesDetails: string[] = [];

  if (!pattern) {
    pattern = 'standard';
  }
  
  const currentPatternType = Array.isArray(pattern) ? 'custom' : pattern;

  if (currentPatternType === 'custom') {
    const customPatternCells = pattern as CustomPattern;
    if (customPatternCells && customPatternCells.length > 0) {
      const { needed } = checkPatternCells(customPatternCells, card, calledNumbers);
      if (needed === 0) {
        isBingo = true;
        winningLinesDetails.push("Personalizado");
      }
      minNumbersToWin = needed;
    } else {
        minNumbersToWin = 0; // No pattern, no win condition
    }
  } else if (currentPatternType === 'standard' || currentPatternType === 'i_shape') {
    const linesToCheck: ({ type: string; lineNumbers: (number | "FREE")[], cells: Array<[number,number]> })[] = [];

    // Rows (only for 'standard')
    if (currentPatternType === 'standard') {
      for (let i = 0; i < 5; i++) {
        linesToCheck.push({ 
          type: `Fila ${i + 1}`, 
          lineNumbers: BINGO_LETTERS.map(letter => card.columns[letter][i]),
          cells: BINGO_LETTERS.map((_, colIdx) => [i, colIdx] as [number,number])
        });
      }
    }

    // Columns (for 'standard' and 'i_shape')
    for (let i = 0; i < 5; i++) {
      linesToCheck.push({ 
        type: `Columna ${BINGO_LETTERS[i]}`, 
        lineNumbers: card.columns[BINGO_LETTERS[i]],
        cells: card.columns[BINGO_LETTERS[i]].map((_, rowIdx) => [rowIdx, i] as [number,number])
      });
    }
    
    // Diagonals (only for 'standard')
    if (currentPatternType === 'standard') {
      linesToCheck.push({ 
        type: "Diagonal NO-SE", 
        lineNumbers: BINGO_LETTERS.map((letter, idx) => card.columns[letter][idx]),
        cells: BINGO_LETTERS.map((_, idx) => [idx, idx] as [number,number])
      });
      linesToCheck.push({ 
        type: "Diagonal NE-SO", 
        lineNumbers: BINGO_LETTERS.map((letter, idx) => card.columns[letter][4 - idx]),
        cells: BINGO_LETTERS.map((_, idx) => [4-idx, idx] as [number,number])
      });
    }

    for (const line of linesToCheck) {
      const { needed } = checkPatternCells(line.cells, card, calledNumbers);
      if (needed === 0) {
        isBingo = true;
        winningLinesDetails.push(line.type);
      }
      if (needed > 0 && needed < minNumbersToWin) {
        minNumbersToWin = needed;
      }
    }
    if (isBingo) {
      minNumbersToWin = 0;
    } else if (minNumbersToWin === Infinity && linesToCheck.length > 0) {
       // If no numbers called on any line of this pattern type, it needs all of them.
      minNumbersToWin = linesToCheck[0].cells.length; // e.g., 5 for a standard line
    }


  } else if (currentPatternType === 'e_shape') {
    const { needed } = checkPatternCells(E_SHAPE_CELLS, card, calledNumbers);
    if (needed === 0) {
      isBingo = true;
      winningLinesDetails.push("Forma E");
    }
    minNumbersToWin = needed;
  } else if (currentPatternType === 's_shape') {
    const { needed } = checkPatternCells(S_SHAPE_CELLS, card, calledNumbers);
    if (needed === 0) {
      isBingo = true;
      winningLinesDetails.push("Forma S");
    }
    minNumbersToWin = needed;
  } else if (currentPatternType === 'full_card') {
    const { needed } = checkPatternCells(FULL_CARD_CELLS, card, calledNumbers);
    if (needed === 0) {
      isBingo = true;
      winningLinesDetails.push("Cartón Lleno");
    }
    minNumbersToWin = needed;
  }
  
  if (minNumbersToWin === Infinity) { 
      minNumbersToWin = 5;
  }


  return { isBingo, numbersToWin: minNumbersToWin, winningLines: winningLinesDetails };
}


export function validateImportedCards(data: any): BingoCardType[] | string {
  if (!Array.isArray(data)) {
    return "Imported data is not an array.";
  }
  if (data.length > CARD_LIMIT) {
    return `Cannot import more than ${CARD_LIMIT} cards. File contains ${data.length}.`;
  }

  const validatedCards: BingoCardType[] = [];
  for (const item of data) {
    if (typeof item !== 'object' || item === null) return "Invalid card data found.";
    if (typeof item.id !== 'string') item.id = generateUniqueId();

    if (typeof item.columns !== 'object' || item.columns === null) return "Card columns are missing.";
    
    const columns: Partial<BingoCardType['columns']> = {};
    for (const letter of BINGO_LETTERS) {
      if (!Array.isArray(item.columns[letter]) || item.columns[letter].length !== 5) {
        return `Invalid data for column ${letter} in card ID ${item.id}. Must be an array of 5 items.`;
      }
      
      const colData = item.columns[letter].map((val: any, index: number) => {
        if (letter === 'N' && index === 2) {
          if (val !== 'FREE') return `Card ID ${item.id}: Column N middle element must be 'FREE'.`;
          return 'FREE';
        }
        if (typeof val !== 'number') throw new Error(`Invalid number ${val} in column ${letter} for card ID ${item.id}.`);
        
        const range = NUMBERS_PER_LETTER[letter];
        // For N column, numbers are around FREE space, so indices 0,1,3,4
        const isNSpaceForNumber = letter === 'N' && index !== 2;
        if (isNSpaceForNumber || letter !== 'N') {
            if (val < range.min || val > range.max) {
                 // Allow numbers outside standard range for manual cards, but log or handle if strict validation needed.
                 // For now, accept them.
            }
        }
        return val;
      });
      if (typeof colData === 'string') return colData; // Error message from map
      columns[letter] = colData as any;
    }
    if (columns.N?.[2] !== 'FREE') return `Card ID ${item.id}: Column N middle element must be 'FREE'.`;

    validatedCards.push({ id: item.id, columns: columns as BingoCardType['columns'] });
  }
  return validatedCards;
}
