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
      N: [], // N will be special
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
  numbersToWin: number; // Minimum numbers to win on any line
  winningLines: string[]; // Descriptions of winning lines if isBingo is true
}

export function checkCardStatus(card: BingoCardType, calledNumbers: Set<number>): CardStatus {
  let isBingo = false;
  let minNumbersToWin = Infinity;
  const winningLinesDetails: string[] = [];

  const linesToCheck: ({ type: string; lineNumbers: (number | "FREE")[] })[] = [];

  // Rows
  for (let i = 0; i < 5; i++) {
    linesToCheck.push({ type: `Row ${i + 1}`, lineNumbers: BINGO_LETTERS.map(letter => card.columns[letter][i])});
  }
  // Columns
  for (let i = 0; i < 5; i++) {
    linesToCheck.push({ type: `${BINGO_LETTERS[i]} Column`, lineNumbers: card.columns[BINGO_LETTERS[i]]});
  }
  // Diagonals
  linesToCheck.push({ type: "Diagonal TL-BR", lineNumbers: BINGO_LETTERS.map((letter, idx) => card.columns[letter][idx])});
  linesToCheck.push({ type: "Diagonal TR-BL", lineNumbers: BINGO_LETTERS.map((letter, idx) => card.columns[letter][4 - idx])});


  for (const line of linesToCheck) {
    let calledInLine = 0;
    let numbersInLineNotCalled: (number | "FREE")[] = [];
    for (const num of line.lineNumbers) {
      if (num === "FREE" || calledNumbers.has(num)) {
        calledInLine++;
      } else {
        numbersInLineNotCalled.push(num);
      }
    }

    if (calledInLine === 5) {
      isBingo = true;
      winningLinesDetails.push(line.type);
    }
    const needed = 5 - calledInLine;
    if (needed > 0 && needed < minNumbersToWin) {
      minNumbersToWin = needed;
    }
  }
  
  if (isBingo) {
    minNumbersToWin = 0;
  } else if (minNumbersToWin === Infinity) { // No line has any called numbers yet but not bingo
      minNumbersToWin = 5; // Default if no progress on any line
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
    if (typeof item.id !== 'string') item.id = generateUniqueId(); // Assign ID if missing

    if (typeof item.columns !== 'object' || item.columns === null) return "Card columns are missing.";
    
    const columns: Partial<BingoCardType['columns']> = {};
    for (const letter of BINGO_LETTERS) {
      if (!Array.isArray(item.columns[letter]) || item.columns[letter].length !== 5) {
        return `Invalid data for column ${letter} in card ID ${item.id}. Must be an array of 5 items.`;
      }
      // Basic validation for numbers and 'FREE'
      const colData = item.columns[letter].map((val: any) => {
        if (letter === 'N' && item.columns[letter].indexOf(val) === 2 && val === 'FREE') return 'FREE';
        if (typeof val !== 'number') throw new Error(`Invalid number ${val} in column ${letter}`);
        // Range check (simplified, full validation can be more complex)
        const range = NUMBERS_PER_LETTER[letter];
        if (val !== 'FREE' && (val < range.min || val > range.max) && !(letter === 'N' && item.columns[letter].indexOf(val) === 2)) {
           // allow numbers outside standard range if it's not the free space, user might customize manually
        }
        return val;
      });
      columns[letter] = colData as any; // Trusting structure after map
    }
    // Ensure N column structure is specifically [num, num, 'FREE', num, num]
    if (columns.N?.[2] !== 'FREE') return `Card ID ${item.id}: Column N middle element must be 'FREE'.`;

    validatedCards.push({ id: item.id, columns: columns as BingoCardType['columns'] });
  }
  return validatedCards;
}
