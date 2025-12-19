import { useState, useEffect } from "react";

const GRID_SIZE = 4;
const NUMBERS = [1, 2, 3, 4];

type Cell = {
	value: number | null;
	isFixed: boolean;
};

export default function SudokuGame() {
	const [grid, setGrid] = useState<Cell[][]>([]);
	const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
	const [errors, setErrors] = useState(0);
	const [gameWon, setGameWon] = useState(false);

	const isValid = (row: number, col: number, value: number, currentGrid: Cell[][]): boolean => {
		// Check row
		for (let c = 0; c < GRID_SIZE; c++) {
			if (c !== col && currentGrid[row][c].value === value) return false;
		}

		// Check column
		for (let r = 0; r < GRID_SIZE; r++) {
			if (r !== row && currentGrid[r][col].value === value) return false;
		}

		// Check 2x2 box
		const boxRow = Math.floor(row / 2) * 2;
		const boxCol = Math.floor(col / 2) * 2;
		for (let r = boxRow; r < boxRow + 2; r++) {
			for (let c = boxCol; c < boxCol + 2; c++) {
				if (r !== row && c !== col && currentGrid[r][c].value === value) return false;
			}
		}

		return true;
	};

	const generatePuzzle = (): Cell[][] => {
		const solved: Cell[][] = Array(GRID_SIZE)
			.fill(null)
			.map(() =>
				Array(GRID_SIZE)
					.fill(null)
					.map(() => ({ value: null, isFixed: false })),
			);

		// Fill a simple valid solution
		const solution = [
			[1, 2, 3, 4],
			[3, 4, 1, 2],
			[2, 1, 4, 3],
			[4, 3, 2, 1],
		];

		for (let r = 0; r < GRID_SIZE; r++) {
			for (let c = 0; c < GRID_SIZE; c++) {
				solved[r][c] = { value: solution[r][c], isFixed: false };
			}
		}

		// Remove some cells to create puzzle (keep 6-8 cells filled)
		const cellsToRemove = 10;
		let removed = 0;
		while (removed < cellsToRemove) {
			const r = Math.floor(Math.random() * GRID_SIZE);
			const c = Math.floor(Math.random() * GRID_SIZE);
			if (solved[r][c].value !== null) {
				solved[r][c] = { value: null, isFixed: false };
				removed++;
			}
		}

		// Mark remaining cells as fixed
		for (let r = 0; r < GRID_SIZE; r++) {
			for (let c = 0; c < GRID_SIZE; c++) {
				if (solved[r][c].value !== null) {
					solved[r][c].isFixed = true;
				}
			}
		}

		return solved;
	};

	const initializeGame = () => {
		const newGrid = generatePuzzle();
		setGrid(newGrid);
		setSelectedCell(null);
		setErrors(0);
		setGameWon(false);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		// Check if puzzle is solved
		if (grid.length === 0) return;

		const isComplete = grid.every((row) =>
			row.every((cell) => cell.value !== null),
		);

		if (isComplete) {
			const hasErrors = grid.some((row, r) =>
				row.some((cell, c) => !isValid(r, c, cell.value!, grid)),
			);

			if (!hasErrors) {
				setGameWon(true);
			}
		}
	}, [grid]);

	const handleCellClick = (row: number, col: number) => {
		if (grid[row][col].isFixed || gameWon) return;
		setSelectedCell({ row, col });
	};

	const handleNumberClick = (num: number) => {
		if (!selectedCell || gameWon) return;

		const { row, col } = selectedCell;
		const newGrid = [...grid];
		const newRow = [...newGrid[row]];
		newRow[col] = { ...newRow[col], value: num };
		newGrid[row] = newRow;

		// Check if placement is valid
		if (!isValid(row, col, num, newGrid)) {
			setErrors((prev) => prev + 1);
		}

		setGrid(newGrid);
	};

	const clearCell = () => {
		if (!selectedCell || gameWon) return;

		const { row, col } = selectedCell;
		const newGrid = [...grid];
		const newRow = [...newGrid[row]];
		newRow[col] = { ...newRow[col], value: null };
		newGrid[row] = newRow;
		setGrid(newGrid);
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Sudoku</h1>
				<div className="game-stats">
					<p className="stat">Errors: {errors}</p>
				</div>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You solved the puzzle! 🎉
					</div>
				)}
			</div>

			<div className="sudoku-container">
				<div className="sudoku-grid">
					{grid.map((row, rowIndex) =>
						row.map((cell, colIndex) => {
							const isSelected =
								selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
							const boxRow = Math.floor(rowIndex / 2);
							const boxCol = Math.floor(colIndex / 2);
							const isBoxBorder =
								rowIndex % 2 === 0 || colIndex % 2 === 0;

							return (
								<button
									key={`${rowIndex}-${colIndex}`}
									className={`sudoku-cell ${isSelected ? "selected" : ""} ${
										cell.isFixed ? "fixed" : ""
									} ${isBoxBorder ? "box-border" : ""}`}
									onClick={() => handleCellClick(rowIndex, colIndex)}
									type="button"
									disabled={cell.isFixed || gameWon}
								>
									{cell.value}
								</button>
							);
						}),
					)}
				</div>
			</div>

			<div className="sudoku-controls">
				<div className="number-buttons">
					{NUMBERS.map((num) => (
						<button
							key={num}
							className="number-button"
							onClick={() => handleNumberClick(num)}
							type="button"
							disabled={!selectedCell || gameWon}
						>
							{num}
						</button>
					))}
				</div>
				<button
					className="clear-button"
					onClick={clearCell}
					type="button"
					disabled={!selectedCell || gameWon}
				>
					Clear
				</button>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Click a cell, then click a number to fill it. Each row, column, and 2x2 box must contain 1-4.
				</p>
			</div>
		</div>
	);
}

