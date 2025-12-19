import { useState, useEffect } from "react";

const WORDS = ["CAT", "DOG", "BIRD", "FISH", "TREE", "SUN", "MOON", "STAR"];
const GRID_SIZE = 12;

type Cell = {
	letter: string;
	selected: boolean;
	partOfWord: boolean;
};

export default function WordSearchGame() {
	const [grid, setGrid] = useState<Cell[][]>([]);
	const [selectedCells, setSelectedCells] = useState<{ row: number; col: number }[]>([]);
	const [foundWords, setFoundWords] = useState<string[]>([]);
	const [gameWon, setGameWon] = useState(false);

	const generateGrid = (): Cell[][] => {
		const newGrid: Cell[][] = [];
		const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

		// Initialize grid with random letters
		for (let i = 0; i < GRID_SIZE; i++) {
			newGrid[i] = [];
			for (let j = 0; j < GRID_SIZE; j++) {
				newGrid[i][j] = {
					letter: alphabet[Math.floor(Math.random() * alphabet.length)],
					selected: false,
					partOfWord: false,
				};
			}
		}

		// Place words horizontally
		const wordsToPlace = [...WORDS];
		let placedCount = 0;

		for (const word of wordsToPlace) {
			if (placedCount >= 6) break; // Limit to 6 words for simplicity
			
			const row = Math.floor(Math.random() * GRID_SIZE);
			const col = Math.floor(Math.random() * Math.max(1, GRID_SIZE - word.length));
			
			let canPlace = true;
			for (let i = 0; i < word.length; i++) {
				if (newGrid[row][col + i].partOfWord) {
					canPlace = false;
					break;
				}
			}

			if (canPlace) {
				for (let i = 0; i < word.length; i++) {
					newGrid[row][col + i] = {
						letter: word[i],
						selected: false,
						partOfWord: true,
					};
				}
				placedCount++;
			}
		}

		return newGrid;
	};

	const initializeGame = () => {
		const newGrid = generateGrid();
		setGrid(newGrid);
		setSelectedCells([]);
		setFoundWords([]);
		setGameWon(false);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		if (foundWords.length === WORDS.length) {
			setGameWon(true);
		}
	}, [foundWords]);

	const handleCellClick = (row: number, col: number) => {
		if (gameWon) return;

		const cell = grid[row][col];
		if (!cell.partOfWord || cell.selected) return;

		// Check if this cell is adjacent to the last selected cell (horizontal only)
		let newSelected: { row: number; col: number }[];
		
		if (selectedCells.length === 0) {
			// Start new selection
			newSelected = [{ row, col }];
		} else {
			const last = selectedCells[selectedCells.length - 1];
			// Check if clicked cell is horizontally adjacent
			if (row === last.row && Math.abs(col - last.col) === 1) {
				newSelected = [...selectedCells, { row, col }];
			} else {
				// Start new selection from this cell
				newSelected = [{ row, col }];
			}
		}

		setSelectedCells(newSelected);

		const selectedLetters = newSelected.map((s) => grid[s.row][s.col].letter).join("");
		const reversedLetters = selectedLetters.split("").reverse().join("");

		// Check if selected letters form a word
		for (const word of WORDS) {
			if (
				(selectedLetters === word || reversedLetters === word) &&
				!foundWords.includes(word) &&
				newSelected.length === word.length
			) {
				setFoundWords([...foundWords, word]);
				setGrid((prevGrid) =>
					prevGrid.map((r, ri) =>
						r.map((c, ci) => {
							const isSelected = newSelected.some((s) => s.row === ri && s.col === ci);
							return isSelected ? { ...c, selected: true } : c;
						}),
					),
				);
				setSelectedCells([]);
				return;
			}
		}

		// Highlight selected cells
		setGrid((prevGrid) =>
			prevGrid.map((r, ri) =>
				r.map((c, ci) => {
					const isSelected = newSelected.some((s) => s.row === ri && s.col === ci);
					return isSelected ? { ...c, selected: true } : c;
				}),
			),
		);

		// Clear selection after a delay if no match
		if (newSelected.length >= 5) {
			setTimeout(() => {
				setSelectedCells([]);
				setGrid((prevGrid) =>
					prevGrid.map((r) => r.map((c) => ({ ...c, selected: false }))),
				);
			}, 1500);
		}
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Word Search</h1>
				<div className="word-list">
					<p className="word-list-title">Find these words:</p>
					<div className="words-container">
						{WORDS.map((word) => (
							<span
								key={word}
								className={`word-item ${foundWords.includes(word) ? "found" : ""}`}
							>
								{word}
							</span>
						))}
					</div>
				</div>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You found all words! 🎉
					</div>
				)}
			</div>

			<div className="wordsearch-container">
				<div className="wordsearch-grid">
					{grid.map((row, rowIndex) =>
						row.map((cell, colIndex) => (
							<button
								key={`${rowIndex}-${colIndex}`}
								className={`wordsearch-cell ${cell.selected ? "selected" : ""} ${
									cell.partOfWord ? "word-cell" : ""
								}`}
								onClick={() => handleCellClick(rowIndex, colIndex)}
								type="button"
								disabled={gameWon}
							>
								{cell.letter}
							</button>
						)),
					)}
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Click on letters to find words. Words are placed horizontally.
				</p>
			</div>
		</div>
	);
}

