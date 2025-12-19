import { useState, useEffect } from "react";

const PUZZLE_SIZE = 4;
const TOTAL_CELLS = PUZZLE_SIZE * PUZZLE_SIZE;

export default function NumberPuzzleGame() {
	const [numbers, setNumbers] = useState<number[]>([]);
	const [emptyIndex, setEmptyIndex] = useState(TOTAL_CELLS - 1);
	const [moves, setMoves] = useState(0);
	const [gameWon, setGameWon] = useState(false);
	const [startTime, setStartTime] = useState<number | null>(null);
	const [elapsedTime, setElapsedTime] = useState(0);

	const initializeGame = () => {
		const ordered = Array.from({ length: TOTAL_CELLS - 1 }, (_, i) => i + 1);
		const shuffled = [...ordered].sort(() => Math.random() - 0.5);
		shuffled.push(0); // Empty cell represented as 0
		
		setNumbers(shuffled);
		setEmptyIndex(shuffled.indexOf(0));
		setMoves(0);
		setGameWon(false);
		setStartTime(Date.now());
		setElapsedTime(0);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		if (gameWon || !startTime) return;

		const interval = setInterval(() => {
			setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
		}, 1000);

		return () => clearInterval(interval);
	}, [gameWon, startTime]);

	useEffect(() => {
		// Check if puzzle is solved
		const isSolved = numbers.every(
			(num, index) => num === 0 || num === index + 1,
		) && numbers[TOTAL_CELLS - 1] === 0;

		if (isSolved && numbers.length > 0) {
			setGameWon(true);
		}
	}, [numbers]);

	const canMove = (index: number): boolean => {
		const row = Math.floor(index / PUZZLE_SIZE);
		const col = index % PUZZLE_SIZE;
		const emptyRow = Math.floor(emptyIndex / PUZZLE_SIZE);
		const emptyCol = emptyIndex % PUZZLE_SIZE;

		// Check if adjacent to empty cell
		return (
			(Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
			(Math.abs(col - emptyCol) === 1 && row === emptyRow)
		);
	};

	const handleCellClick = (index: number) => {
		if (gameWon || !canMove(index)) return;

		const newNumbers = [...numbers];
		newNumbers[emptyIndex] = newNumbers[index];
		newNumbers[index] = 0;

		setNumbers(newNumbers);
		setEmptyIndex(index);
		setMoves((prev) => prev + 1);
	};

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Number Puzzle</h1>
				<div className="game-stats">
					<p className="stat">Moves: {moves}</p>
					<p className="stat">Time: {formatTime(elapsedTime)}</p>
				</div>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You solved it in {moves} moves and {formatTime(elapsedTime)}! 🎉
					</div>
				)}
			</div>

			<div className="puzzle-container">
				<div className="puzzle-grid">
					{numbers.map((num, index) => (
						<button
							key={index}
							className={`puzzle-cell ${num === 0 ? "empty" : ""} ${
								canMove(index) ? "can-move" : ""
							}`}
							onClick={() => handleCellClick(index)}
							type="button"
							disabled={num === 0 || gameWon || !canMove(index)}
						>
							{num !== 0 && num}
						</button>
					))}
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Click on numbers adjacent to the empty space to move them. Arrange numbers 1-15 in order!
				</p>
			</div>
		</div>
	);
}

