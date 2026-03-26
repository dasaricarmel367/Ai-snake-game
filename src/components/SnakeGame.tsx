import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';

// Grid settings
const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // Moving up
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef<number | null>(null);

  // Keep ref in sync with state for the game loop
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' && hasStarted && !gameOver) {
      setIsPaused(p => !p);
      return;
    }

    if (!hasStarted || gameOver || isPaused) return;

    const currentDir = directionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, [hasStarted, gameOver, isPaused]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !hasStarted) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const currentDir = directionRef.current;
      const newHead = {
        x: head.x + currentDir.x,
        y: head.y + currentDir.y,
      };

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
        // Don't pop the tail, so it grows
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  }, [food, gameOver, isPaused, hasStarted, generateFood]);

  useEffect(() => {
    if (hasStarted && !gameOver && !isPaused) {
      // Speed up slightly as score increases, maxing out at 50ms
      const currentSpeed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
      gameLoopRef.current = window.setInterval(moveSnake, currentSpeed);
    }
    
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, hasStarted, gameOver, isPaused, score]);

  return (
    <div className="flex flex-col items-center">
      {/* Score Display */}
      <div className="mb-6 flex items-center justify-between w-full max-w-md px-4">
        <div className="flex flex-col">
          <span className="text-cyan-400 font-mono text-sm uppercase tracking-widest">Score</span>
          <span className="text-4xl font-bold text-white drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] font-mono">
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        
        <div className="flex gap-2">
          {isPaused && !gameOver && (
            <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 rounded font-mono text-sm animate-pulse">
              PAUSED
            </span>
          )}
        </div>
      </div>

      {/* Game Board */}
      <div className="relative bg-gray-950 border-2 border-cyan-400 rounded-xl shadow-[0_0_30px_rgba(34,211,238,0.2)] p-2">
        <div 
          className="grid gap-[1px] bg-gray-800/50"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(80vw, 400px)',
            height: 'min(80vw, 400px)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some((segment, idx) => idx !== 0 && segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`w-full h-full rounded-sm ${
                  isSnakeHead 
                    ? 'bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)] z-10' 
                    : isSnakeBody 
                      ? 'bg-cyan-500/80 shadow-[0_0_5px_rgba(6,182,212,0.5)]' 
                      : isFood 
                        ? 'bg-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.9)] animate-pulse rounded-full scale-75' 
                        : 'bg-gray-900/50'
                }`}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver) && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center z-20 p-4">
            <div className="border-2 border-cyan-400 w-full h-full flex flex-col items-center justify-center p-6">
              {gameOver ? (
                <>
                  <h2 className="text-4xl font-bold text-red-500 mb-2 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)] font-mono">
                    GAME OVER
                  </h2>
                  <p className="text-cyan-400 font-mono mb-6">Final Score: {score}</p>
                </>
              ) : (
                <h2 className="text-3xl font-bold text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] font-mono tracking-widest">
                  NEON SNAKE
                </h2>
              )}
              <motion.button
                onClick={resetGame}
                animate={{ 
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0px 0px 20px rgba(8,145,178,0.6)", 
                    "0px 0px 40px rgba(8,145,178,1)", 
                    "0px 0px 20px rgba(8,145,178,0.6)"
                  ]
                }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-cyan-600 text-white font-bold rounded-lg focus:outline-none font-mono tracking-wider"
              >
                {gameOver ? 'PLAY AGAIN' : 'START GAME'}
              </motion.button>
              <p className="text-gray-500 font-mono text-xs mt-6 text-center">Use Arrow Keys or WASD to move</p>
              <p className="text-gray-500 font-mono text-xs mt-1 text-center">Spacebar to pause</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
