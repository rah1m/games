import { useState, useEffect } from "react";

const BINGO_SIZE = 5;
const NUMBERS_PER_COLUMN = 15;

type BingoCell = {
	number: number;
	marked: boolean;
};

export default function BingoGame() {
	const [card, setCard] = useState<BingoCell[][]>([]);
	const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
	const [currentNumber, setCurrentNumber] = useState<number | null>(null);
	const [isCalling, setIsCalling] = useState(false);
	const [bingo, setBingo] = useState(false);

	const generateCard = (): BingoCell[][] => {
		const newCard: BingoCell[][] = [];

		for (let col = 0; col < BINGO_SIZE; col++) {
			const column: BingoCell[] = [];
			const numbers: number[] = [];

			// Generate unique numbers for this column
			while (numbers.length < BINGO_SIZE) {
				const num =
					col * NUMBERS_PER_COLUMN +
					Math.floor(Math.random() * NUMBERS_PER_COLUMN) +
					1;
				if (!numbers.includes(num)) {
					numbers.push(num);
				}
			}

			numbers.sort((a, b) => a - b);

			// Free space in the middle
			if (col === 2) {
				numbers[2] = 0; // 0 represents free space
			}

			for (let row = 0; row < BINGO_SIZE; row++) {
				column.push({
					number: numbers[row],
					marked: col === 2 && row === 2, // Free space is always marked
				});
			}

			newCard.push(column);
		}

		// Transpose to get rows
		const transposed: BingoCell[][] = [];
		for (let row = 0; row < BINGO_SIZE; row++) {
			transposed[row] = [];
			for (let col = 0; col < BINGO_SIZE; col++) {
				transposed[row][col] = newCard[col][row];
			}
		}

		return transposed;
	};

	const initializeGame = () => {
		const newCard = generateCard();
		setCard(newCard);
		setCalledNumbers([]);
		setCurrentNumber(null);
		setIsCalling(false);
		setBingo(false);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		// Check for BINGO
		if (card.length === 0) return;

		// Check rows
		for (let row = 0; row < BINGO_SIZE; row++) {
			if (card[row].every((cell) => cell.marked)) {
				setBingo(true);
				return;
			}
		}

		// Check columns
		for (let col = 0; col < BINGO_SIZE; col++) {
			if (card.every((row) => row[col].marked)) {
				setBingo(true);
				return;
			}
		}

		// Check diagonal top-left to bottom-right
		if (card.every((row, index) => row[index].marked)) {
			setBingo(true);
			return;
		}

		// Check diagonal top-right to bottom-left
		if (card.every((row, index) => row[BINGO_SIZE - 1 - index].marked)) {
			setBingo(true);
			return;
		}
	}, [card]);

	const callNextNumber = () => {
		if (isCalling || calledNumbers.length >= 75) return;

		let newNumber: number;
		do {
			newNumber = Math.floor(Math.random() * 75) + 1;
		} while (calledNumbers.includes(newNumber));

		setIsCalling(true);
		setCurrentNumber(newNumber);

		setTimeout(() => {
			setCalledNumbers([...calledNumbers, newNumber]);
			setCurrentNumber(null);
			setIsCalling(false);
		}, 2000);
	};

	const markNumber = (row: number, col: number) => {
		if (bingo || card[row][col].marked) return;

		const newCard = [...card];
		const newRow = [...newCard[row]];
		newRow[col] = { ...newRow[col], marked: true };
		newCard[row] = newRow;
		setCard(newCard);
	};

	const getColumnLetter = (col: number): string => {
		return ["B", "I", "N", "G", "O"][col];
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Bingo</h1>
				<div className="bingo-caller">
					{currentNumber && (
						<div className="called-number-display">
							<div className="called-number">{currentNumber}</div>
						</div>
					)}
					{!currentNumber && !isCalling && (
						<button
							className="call-button"
							onClick={callNextNumber}
							type="button"
							disabled={calledNumbers.length >= 75 || bingo}
						>
							Call Next Number
						</button>
					)}
					{isCalling && <p className="calling-text">Calling...</p>}
					<p className="called-count">
						Numbers Called: {calledNumbers.length} / 75
					</p>
				</div>
				{bingo && (
					<div className="win-message">
						🎉 BINGO! You Win! 🎉
					</div>
				)}
			</div>

			<div className="bingo-container">
				<div className="bingo-card">
					<div className="bingo-header">
						{["B", "I", "N", "G", "O"].map((letter) => (
							<div key={letter} className="bingo-header-cell">
								{letter}
							</div>
						))}
					</div>
					{card.map((row, rowIndex) => (
						<div key={rowIndex} className="bingo-row">
							{row.map((cell, colIndex) => {
								const isFreeSpace = cell.number === 0;
								const isCalled = calledNumbers.includes(cell.number);
								const shouldMark = isCalled || isFreeSpace;

								return (
									<button
										key={`${rowIndex}-${colIndex}`}
										className={`bingo-cell ${cell.marked ? "marked" : ""} ${
											isFreeSpace ? "free-space" : ""
										} ${isCalled && !cell.marked ? "called" : ""}`}
										onClick={() => markNumber(rowIndex, colIndex)}
										type="button"
										disabled={cell.marked || bingo || !shouldMark}
									>
										{isFreeSpace ? "FREE" : cell.number}
									</button>
								);
							})}
						</div>
					))}
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Card
				</button>
				<p className="help-text">
					Click "Call Next Number" to get a number, then mark it on your card if you have it. Get 5 in a row to win!
				</p>
			</div>
		</div>
	);
}

