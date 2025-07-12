
"use client";

import type { NearWinnerInfo } from '@/hooks/useBingoGame';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NearWinnersDisplayProps {
  nearWinners: NearWinnerInfo[];
  cardCount: number;
}

export function NearWinnersDisplay({ nearWinners, cardCount }: NearWinnersDisplayProps) {
  if (cardCount === 0) {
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
            No hay cartones en juego.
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
      <CardContent className="space-y-2 min-h-[80px]">
        {nearWinners.length > 0 ? (
          nearWinners.map(winner => (
            <div 
              key={winner.id} 
              className={cn(
                "flex justify-between items-center p-2 rounded-md transition-all",
                winner.numbersToWin === 0 ? 'bg-accent/80' : 'bg-secondary/30'
              )}
            >
              <span className="text-sm font-medium text-secondary-foreground truncate" title={`ID: ${winner.id}`}>
                ID: {winner.id.substring(0, 8)}
              </span>
              {winner.numbersToWin === 0 ? (
                 <span className="text-sm font-bold text-accent-foreground flex items-center gap-2 animate-pulse">
                   <PartyPopper size={16} />
                   ¡BINGO!
                 </span>
              ) : (
                <span className="text-sm font-semibold text-primary">
                  {winner.numbersToWin} para ganar
                </span>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center pt-4">
            Aún no hay cartones cerca de ganar.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
