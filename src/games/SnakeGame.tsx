import { useState, useEffect, useCallback } from "react";

const GRID_SIZE = 20;
const CELL_SIZE = 25;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };

type Position = {
	x: number;
	y: number;
};

export default function SnakeGame() {
	const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
	const [food, setFood] = useState<Position>({ x: 15, y: 15 });
	const [direction, setDirection] = useState<Position>(INITIAL_DIRECTION);
	const [gameOver, setGameOver] = useState(false);
	const [score, setScore] = useState(0);
	const [isPaused, setIsPaused] = useState(false);

	const generateFood = useCallback((): Position => {
		let newFood: Position;
		do {
			newFood = {
				x: Math.floor(Math.random() * GRID_SIZE),
				y: Math.floor(Math.random() * GRID_SIZE),
			};
		} while (
			snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)
		);
		return newFood;
	}, [snake]);

	const initializeGame = () => {
		setSnake(INITIAL_SNAKE);
		setFood({ x: 15, y: 15 });
		setDirection(INITIAL_DIRECTION);
		setGameOver(false);
		setScore(0);
		setIsPaused(false);
	};

	const handleKeyPress = useCallback(
		(e: KeyboardEvent) => {
			if (gameOver) return;

			switch (e.key) {
				case "ArrowUp":
					e.preventDefault();
					if (direction.y === 0) setDirection({ x: 0, y: -1 });
					break;
				case "ArrowDown":
					e.preventDefault();
					if (direction.y === 0) setDirection({ x: 0, y: 1 });
					break;
				case "ArrowLeft":
					e.preventDefault();
					if (direction.x === 0) setDirection({ x: -1, y: 0 });
					break;
				case "ArrowRight":
					e.preventDefault();
					if (direction.x === 0) setDirection({ x: 1, y: 0 });
					break;
				case " ":
					e.preventDefault();
					setIsPaused((prev) => !prev);
					break;
			}
		},
		[direction, gameOver],
	);

	useEffect(() => {
		window.addEventListener("keydown", handleKeyPress);
		return () => window.removeEventListener("keydown", handleKeyPress);
	}, [handleKeyPress]);

	useEffect(() => {
		if (gameOver || isPaused) return;

		const gameLoop = setInterval(() => {
			setSnake((prevSnake) => {
				const head = prevSnake[0];
				const newHead = {
					x: head.x + direction.x,
					y: head.y + direction.y,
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
				if (
					prevSnake.some(
						(segment) => segment.x === newHead.x && segment.y === newHead.y,
					)
				) {
					setGameOver(true);
					return prevSnake;
				}

				const newSnake = [newHead, ...prevSnake];

				// Check food collision
				if (newHead.x === food.x && newHead.y === food.y) {
					setScore((prev) => prev + 10);
					setFood(generateFood());
					return newSnake;
				}

				// Remove tail
				return newSnake.slice(0, -1);
			});
		}, 200);

		return () => clearInterval(gameLoop);
	}, [direction, food, gameOver, isPaused, generateFood]);

	const changeDirection = (newDirection: Position) => {
		if (gameOver || isPaused) return;
		// Prevent reversing into itself
		if (
			(newDirection.x !== 0 && direction.x === -newDirection.x) ||
			(newDirection.y !== 0 && direction.y === -newDirection.y)
		) {
			return;
		}
		setDirection(newDirection);
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Snake</h1>
				<div className="game-stats">
					<p className="stat">Score: {score}</p>
					{isPaused && <p className="stat paused">PAUSED</p>}
				</div>
				{gameOver && (
					<div className="lose-message">
						😔 Game Over! Final Score: {score}
					</div>
				)}
			</div>

			<div className="snake-container">
				<div
					className="snake-grid"
					style={{
						gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
						gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
					}}
				>
					{Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
						const x = i % GRID_SIZE;
						const y = Math.floor(i / GRID_SIZE);
						const isSnake = snake.some((s) => s.x === x && s.y === y);
						const isHead = snake[0]?.x === x && snake[0]?.y === y;
						const isFood = food.x === x && food.y === y;

						return (
							<div
								key={i}
								className={`snake-cell ${isSnake ? "snake-body" : ""} ${
									isHead ? "snake-head" : ""
								} ${isFood ? "food" : ""}`}
							>
								{isFood && "🍎"}
								{isHead && "🐍"}
							</div>
						);
					})}
				</div>
			</div>

			<div className="snake-controls">
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => changeDirection({ x: 0, y: -1 })}
						type="button"
						disabled={gameOver || isPaused}
						aria-label="Move Up"
					>
						↑
					</button>
				</div>
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => changeDirection({ x: -1, y: 0 })}
						type="button"
						disabled={gameOver || isPaused}
						aria-label="Move Left"
					>
						←
					</button>
					<button
						className="control-button pause-button"
						onClick={() => setIsPaused((prev) => !prev)}
						type="button"
						disabled={gameOver}
						aria-label="Pause"
					>
						{isPaused ? "▶" : "⏸"}
					</button>
					<button
						className="control-button"
						onClick={() => changeDirection({ x: 1, y: 0 })}
						type="button"
						disabled={gameOver || isPaused}
						aria-label="Move Right"
					>
						→
					</button>
				</div>
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => changeDirection({ x: 0, y: 1 })}
						type="button"
						disabled={gameOver || isPaused}
						aria-label="Move Down"
					>
						↓
					</button>
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Use arrow keys or buttons to control the snake. Eat the apple to grow and score points!
				</p>
			</div>
		</div>
	);
}

