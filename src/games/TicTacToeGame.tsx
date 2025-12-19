import { useState } from "react";

type Player = "X" | "O" | null;
type Board = Player[];

export default function TicTacToeGame() {
	const [board, setBoard] = useState<Board>(Array(9).fill(null));
	const [currentPlayer, setCurrentPlayer] = useState<"X" | "O">("X");
	const [winner, setWinner] = useState<Player | "Tie" | null>(null);
	const [xWins, setXWins] = useState(0);
	const [oWins, setOWins] = useState(0);

	const checkWinner = (currentBoard: Board): Player | "Tie" | null => {
		const lines = [
			[0, 1, 2],
			[3, 4, 5],
			[6, 7, 8],
			[0, 3, 6],
			[1, 4, 7],
			[2, 5, 8],
			[0, 4, 8],
			[2, 4, 6],
		];

		for (const line of lines) {
			const [a, b, c] = line;
			if (
				currentBoard[a] &&
				currentBoard[a] === currentBoard[b] &&
				currentBoard[a] === currentBoard[c]
			) {
				return currentBoard[a];
			}
		}

		if (currentBoard.every((cell) => cell !== null)) {
			return "Tie";
		}

		return null;
	};

	const handleCellClick = (index: number) => {
		if (board[index] || winner) return;

		const newBoard = [...board];
		newBoard[index] = currentPlayer;
		setBoard(newBoard);

		const gameWinner = checkWinner(newBoard);
		if (gameWinner) {
			setWinner(gameWinner);
			if (gameWinner === "X") {
				setXWins((prev) => prev + 1);
			} else if (gameWinner === "O") {
				setOWins((prev) => prev + 1);
			}
		} else {
			setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
		}
	};

	const resetGame = () => {
		setBoard(Array(9).fill(null));
		setCurrentPlayer("X");
		setWinner(null);
	};

	const resetScore = () => {
		setXWins(0);
		setOWins(0);
		resetGame();
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Tic-Tac-Toe</h1>
				<div className="score-board">
					<div className="score-item">
						<span className="score-label">X Wins:</span>
						<span className="score-value">{xWins}</span>
					</div>
					<div className="score-item">
						<span className="score-label">O Wins:</span>
						<span className="score-value">{oWins}</span>
					</div>
				</div>
				{winner && (
					<div className={`win-message ${winner === "Tie" ? "tie-message" : ""}`}>
						{winner === "Tie"
							? "🤝 It's a Tie!"
							: `🎉 Player ${winner} Wins! 🎉`}
					</div>
				)}
				{!winner && (
					<p className="current-player">
						Current Player: <span className={`player-${currentPlayer.toLowerCase()}`}>{currentPlayer}</span>
					</p>
				)}
			</div>

			<div className="tic-tac-toe-container">
				<div className="tic-tac-toe-board">
					{board.map((cell, index) => (
						<button
							key={index}
							className={`ttt-cell ${cell ? `cell-${cell.toLowerCase()}` : ""}`}
							onClick={() => handleCellClick(index)}
							type="button"
							disabled={!!cell || !!winner}
						>
							{cell}
						</button>
					))}
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={resetGame} type="button">
					New Game
				</button>
				<button className="reset-button secondary" onClick={resetScore} type="button">
					Reset Score
				</button>
				<p className="help-text">
					Take turns placing X and O. Get three in a row to win!
				</p>
			</div>
		</div>
	);
}

