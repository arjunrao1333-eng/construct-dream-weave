import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

const Index = () => {
  const [isJumping, setIsJumping] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [obstaclePosition, setObstaclePosition] = useState(100);
  const [dinoBottom, setDinoBottom] = useState(0);
  const gameLoopRef = useRef<number>();

  const jump = () => {
    if (!isJumping && !isGameOver) {
      setIsJumping(true);
      let jumpHeight = 0;
      const jumpInterval = setInterval(() => {
        if (jumpHeight >= 150) {
          clearInterval(jumpInterval);
          const fallInterval = setInterval(() => {
            if (jumpHeight <= 0) {
              clearInterval(fallInterval);
              setIsJumping(false);
              setDinoBottom(0);
            } else {
              jumpHeight -= 5;
              setDinoBottom(jumpHeight);
            }
          }, 20);
        } else {
          jumpHeight += 5;
          setDinoBottom(jumpHeight);
        }
      }, 20);
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (isGameOver) {
          restartGame();
        } else {
          jump();
        }
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isJumping, isGameOver]);

  useEffect(() => {
    if (!isGameOver) {
      gameLoopRef.current = window.setInterval(() => {
        setObstaclePosition((prev) => {
          if (prev < -10) {
            setScore((s) => s + 1);
            return 100;
          }
          return prev - 1;
        });
      }, 20);

      return () => {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      };
    }
  }, [isGameOver]);

  useEffect(() => {
    const dinoLeft = 10;
    const dinoWidth = 8;
    const obstacleWidth = 4;
    
    if (
      obstaclePosition > dinoLeft &&
      obstaclePosition < dinoLeft + dinoWidth &&
      dinoBottom < 50
    ) {
      setIsGameOver(true);
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
  }, [obstaclePosition, dinoBottom]);

  const restartGame = () => {
    setIsGameOver(false);
    setScore(0);
    setObstaclePosition(100);
    setDinoBottom(0);
    setIsJumping(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="mb-8 text-4xl font-bold">T-Rex Runner</h1>
        <div className="mx-auto mb-4 text-2xl font-bold">Score: {score}</div>
        
        <div 
          className="relative mx-auto h-64 w-full max-w-2xl overflow-hidden rounded-lg border-2 border-border bg-muted"
          onClick={isGameOver ? restartGame : jump}
        >
          {/* Ground */}
          <div className="absolute bottom-0 h-1 w-full bg-foreground"></div>
          
          {/* Dino */}
          <div
            className="absolute left-[10%] w-12 h-16 bg-primary rounded transition-none"
            style={{ bottom: `${dinoBottom}px` }}
          >
            <div className="absolute top-2 left-2 w-2 h-2 bg-background rounded-full"></div>
          </div>

          {/* Obstacle */}
          <div
            className="absolute bottom-0 w-8 h-12 bg-destructive"
            style={{ left: `${obstaclePosition}%` }}
          ></div>

          {/* Game Over Overlay */}
          {isGameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
              <h2 className="mb-4 text-3xl font-bold">Game Over!</h2>
              <p className="mb-4 text-xl">Final Score: {score}</p>
              <Button onClick={restartGame}>Play Again</Button>
            </div>
          )}
        </div>

        <p className="mt-4 text-muted-foreground">
          Press SPACE or click to jump
        </p>
      </div>
    </div>
  );
};

export default Index;
