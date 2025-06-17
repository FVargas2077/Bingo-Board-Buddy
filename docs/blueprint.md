# **App Name**: Bingo Board Buddy

## Core Features:

- Bingo Card Display: Display up to 40 bingo cards with a 5x5 grid layout, separated by 'B', 'I', 'N', 'G', 'O' columns.
- Number Selection: Highlight numbers on the card upon selection to track progress.
- Manual Card Creation: Create bingo cards manually, letting the user specify each number on the card.
- Automatic Card Generation: Generate bingo cards automatically with unique numbers, ensuring no repetition within each card, and manage the quantity of cards.
- Import Cards (JSON): Import bingo cards from a JSON file, up to the application limit.
- Export Cards (JSON): Export bingo cards to a JSON file for backup or sharing.
- Bingo Alerts: Display alerts when a card is 3, 2, or 1 numbers away from completion, or when a card is fully filled ('Bingo!').

## Style Guidelines:

- Primary color: Deep indigo (#4B0082) to evoke a sense of focus and sophistication, without being too playful.
- Background color: Very light lavender (#F0F0F8) for a calm and unobtrusive backdrop.
- Accent color: Electric purple (#BF00FF) to highlight active elements and important notifications like bingo alerts.
- Body and headline font: 'Inter' (sans-serif) for a modern, neutral, and readable interface.
- Mobile: Use vertical scrolling, displaying 1-2 cards per view in a card-like widget. Web: Display cards in a grid layout with 4 columns on larger screens. Responsiveness achieved via MediaQuery or LayoutBuilder to adapt text and cell sizes.
- Simple, geometric icons for actions like 'create', 'import', and 'export', ensuring they are distinct and intuitive.
- Use subtle transitions when highlighting numbers and displaying alerts, providing a smooth user experience.