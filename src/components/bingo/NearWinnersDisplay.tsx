
"use client";

import type { NearWinnerInfo } from '@/hooks/useBingoGame';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award } from 'lucide-react';

interface NearWinnersDisplayProps {
  nearWinners: NearWinnerInfo[];
  cardCount: number;
}

export function NearWinnersDisplay({ nearWinners, cardCount }: NearWinnersDisplayProps) {
  if (cardCount === 0 || nearWinners.length === 0) {
    return (
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-center text-lg flex items-center justify-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Casi Ganadores
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center">
            {cardCount === 0 ? "No hay cartones en juego." : "Aún no hay cartones cerca de ganar."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-center text-lg flex items-center justify-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          Casi Ganadores
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {nearWinners.map(winner => (
          <div key={winner.id} className="flex justify-between items-center p-2 bg-secondary/30 rounded-md">
            <span className="text-sm font-medium text-secondary-foreground truncate" title={`ID: ${winner.id}`}>
              ID: {winner.id.substring(0, 8)}
            </span>
            <span className="text-sm font-semibold text-primary">
              {winner.numbersToWin} para ganar
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
