import { useState, useEffect, useCallback } from "react";

type Cell = {
	x: number;
	y: number;
	walls: { top: boolean; right: boolean; bottom: boolean; left: boolean };
	visited: boolean;
};

type Position = {
	x: number;
	y: number;
};

const MAZE_SIZE = 15;
const CELL_SIZE = 40;

export default function LabyrinthGame() {
	const [maze, setMaze] = useState<Cell[][]>([]);
	const [playerPos, setPlayerPos] = useState<Position>({ x: 0, y: 0 });
	const [gameWon, setGameWon] = useState(false);

	const generateMaze = useCallback((): Cell[][] => {
		const cells: Cell[][] = [];
		
		for (let y = 0; y < MAZE_SIZE; y++) {
			cells[y] = [];
			for (let x = 0; x < MAZE_SIZE; x++) {
				cells[y][x] = {
					x,
					y,
					walls: { top: true, right: true, bottom: true, left: true },
					visited: false,
				};
			}
		}

		const stack: Position[] = [];
		const start: Position = { x: 0, y: 0 };
		cells[start.y][start.x].visited = true;
		stack.push(start);

		while (stack.length > 0) {
			const current = stack[stack.length - 1];
			const neighbors: Position[] = [];

			const directions = [
				{ x: 0, y: -1, wall: "top" as const, opposite: "bottom" as const },
				{ x: 1, y: 0, wall: "right" as const, opposite: "left" as const },
				{ x: 0, y: 1, wall: "bottom" as const, opposite: "top" as const },
				{ x: -1, y: 0, wall: "left" as const, opposite: "right" as const },
			];

			for (const dir of directions) {
				const nx = current.x + dir.x;
				const ny = current.y + dir.y;

				if (
					nx >= 0 &&
					nx < MAZE_SIZE &&
					ny >= 0 &&
					ny < MAZE_SIZE &&
					!cells[ny][nx].visited
				) {
					neighbors.push({ x: nx, y: ny });
				}
			}

			if (neighbors.length > 0) {
				const next = neighbors[Math.floor(Math.random() * neighbors.length)];
				const dir = directions.find(
					(d) => d.x === next.x - current.x && d.y === next.y - current.y,
				)!;

				cells[current.y][current.x].walls[dir.wall] = false;
				cells[next.y][next.x].walls[dir.opposite] = false;

				cells[next.y][next.x].visited = true;
				stack.push(next);
			} else {
				stack.pop();
			}
		}

		return cells;
	}, []);

	const startGame = () => {
		const newMaze = generateMaze();
		setMaze(newMaze);
		setPlayerPos({ x: 0, y: 0 });
		setGameWon(false);
	};

	const canMove = (dx: number, dy: number): boolean => {
		if (!maze.length) return false;

		const newX = playerPos.x + dx;
		const newY = playerPos.y + dy;

		if (newX < 0 || newX >= MAZE_SIZE || newY < 0 || newY >= MAZE_SIZE) {
			return false;
		}

		const currentCell = maze[playerPos.y][playerPos.x];
		
		if (dx === 1 && currentCell.walls.right) return false;
		if (dx === -1 && currentCell.walls.left) return false;
		if (dy === 1 && currentCell.walls.bottom) return false;
		if (dy === -1 && currentCell.walls.top) return false;

		return true;
	};

	const movePlayer = (dx: number, dy: number) => {
		if (!canMove(dx, dy) || gameWon) return;

		setPlayerPos((prev) => {
			const newPos = { x: prev.x + dx, y: prev.y + dy };
			
			if (newPos.x === MAZE_SIZE - 1 && newPos.y === MAZE_SIZE - 1) {
				setGameWon(true);
			}
			
			return newPos;
		});
	};

	useEffect(() => {
		startGame();
	}, []);

	useEffect(() => {
		if (!maze.length) return;

		const handleKeyPress = (e: KeyboardEvent) => {
			switch (e.key) {
				case "ArrowUp":
					e.preventDefault();
					movePlayer(0, -1);
					break;
				case "ArrowDown":
					e.preventDefault();
					movePlayer(0, 1);
					break;
				case "ArrowLeft":
					e.preventDefault();
					movePlayer(-1, 0);
					break;
				case "ArrowRight":
					e.preventDefault();
					movePlayer(1, 0);
					break;
			}
		};

		window.addEventListener("keydown", handleKeyPress);
		return () => window.removeEventListener("keydown", handleKeyPress);
	}, [playerPos, maze, gameWon]);

	if (!maze.length) {
		return <div>Loading...</div>;
	}

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Labyrinth Game</h1>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You completed the maze! 🎉
					</div>
				)}
			</div>

			<div className="maze-container">
				<div
					className="maze"
					style={{
						gridTemplateColumns: `repeat(${MAZE_SIZE}, ${CELL_SIZE}px)`,
						gridTemplateRows: `repeat(${MAZE_SIZE}, ${CELL_SIZE}px)`,
					}}
				>
					{maze.map((row, y) =>
						row.map((cell, x) => (
							<div
								key={`${x}-${y}`}
								className={`cell ${x === playerPos.x && y === playerPos.y ? "player" : ""} ${
									x === MAZE_SIZE - 1 && y === MAZE_SIZE - 1 ? "exit" : ""
								}`}
								style={{
									borderTop: cell.walls.top ? "3px solid #333" : "none",
									borderRight: cell.walls.right ? "3px solid #333" : "none",
									borderBottom: cell.walls.bottom ? "3px solid #333" : "none",
									borderLeft: cell.walls.left ? "3px solid #333" : "none",
								}}
							>
								{x === playerPos.x && y === playerPos.y && (
									<div className="player-icon">●</div>
								)}
								{x === MAZE_SIZE - 1 && y === MAZE_SIZE - 1 && (
									<div className="exit-icon">★</div>
								)}
							</div>
						)),
					)}
				</div>
			</div>

			<div className="controls">
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => movePlayer(0, -1)}
						type="button"
						disabled={!canMove(0, -1) || gameWon}
						aria-label="Move Up"
					>
						↑
					</button>
				</div>
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => movePlayer(-1, 0)}
						type="button"
						disabled={!canMove(-1, 0) || gameWon}
						aria-label="Move Left"
					>
						←
					</button>
					<button
						className="control-button"
						onClick={() => movePlayer(1, 0)}
						type="button"
						disabled={!canMove(1, 0) || gameWon}
						aria-label="Move Right"
					>
						→
					</button>
				</div>
				<div className="control-row">
					<button
						className="control-button"
						onClick={() => movePlayer(0, 1)}
						type="button"
						disabled={!canMove(0, 1) || gameWon}
						aria-label="Move Down"
					>
						↓
					</button>
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={startGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Use arrow keys or buttons to move. Reach the star ★ to win!
				</p>
			</div>
		</div>
	);
}

