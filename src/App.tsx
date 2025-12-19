import { useState } from "react";
import "./App.css";
import LabyrinthGame from "./games/LabyrinthGame";
import MemoryGame from "./games/MemoryGame";
import WordSearchGame from "./games/WordSearchGame";
import TicTacToeGame from "./games/TicTacToeGame";
import NumberPuzzleGame from "./games/NumberPuzzleGame";
import SudokuGame from "./games/SudokuGame";
import HangmanGame from "./games/HangmanGame";
import SimonSaysGame from "./games/SimonSaysGame";
import SnakeGame from "./games/SnakeGame";
import BingoGame from "./games/BingoGame";

type GameType = "menu" | "labyrinth" | "memory" | "wordsearch" | "tictactoe" | "numberpuzzle" | "sudoku" | "hangman" | "simonsays" | "snake" | "bingo";

function App() {
	const [currentGame, setCurrentGame] = useState<GameType>("menu");

	const games = [
		{
			id: "labyrinth" as GameType,
			name: "Labyrinth",
			description: "Navigate through the maze to reach the exit",
			icon: "🧩",
		},
		{
			id: "memory" as GameType,
			name: "Memory Cards",
			description: "Match pairs of cards by remembering their positions",
			icon: "🎴",
		},
		{
			id: "wordsearch" as GameType,
			name: "Word Search",
			description: "Find hidden words in the grid",
			icon: "🔍",
		},
		{
			id: "tictactoe" as GameType,
			name: "Tic-Tac-Toe",
			description: "Classic game of X's and O's",
			icon: "⭕",
		},
		{
			id: "numberpuzzle" as GameType,
			name: "Number Puzzle",
			description: "Arrange numbers in the correct sequence",
			icon: "🔢",
		},
		{
			id: "sudoku" as GameType,
			name: "Sudoku",
			description: "Fill the grid with numbers 1-4",
			icon: "9️⃣",
		},
		{
			id: "hangman" as GameType,
			name: "Hangman",
			description: "Guess the word letter by letter",
			icon: "🎯",
		},
		{
			id: "simonsays" as GameType,
			name: "Simon Says",
			description: "Repeat the color sequence",
			icon: "🎨",
		},
		{
			id: "snake" as GameType,
			name: "Snake",
			description: "Guide the snake to eat food",
			icon: "🐍",
		},
		{
			id: "bingo" as GameType,
			name: "Bingo",
			description: "Mark numbers as they are called",
			icon: "🎲",
		},
	];

	if (currentGame === "menu") {
		return (
			<div className="game-container">
				<div className="menu-screen">
					<h1 className="main-title">Game Collection</h1>
					<p className="menu-subtitle">Choose a game to play</p>
					<div className="games-grid">
						{games.map((game) => (
							<button
								key={game.id}
								className="game-card"
								onClick={() => setCurrentGame(game.id)}
								type="button"
							>
								<div className="game-icon">{game.icon}</div>
								<h2 className="game-card-title">{game.name}</h2>
								<p className="game-card-description">{game.description}</p>
							</button>
						))}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="game-container">
			<button
				className="back-button"
				onClick={() => setCurrentGame("menu")}
				type="button"
			>
				← Back to Menu
			</button>
			{currentGame === "labyrinth" && <LabyrinthGame />}
			{currentGame === "memory" && <MemoryGame />}
			{currentGame === "wordsearch" && <WordSearchGame />}
			{currentGame === "tictactoe" && <TicTacToeGame />}
			{currentGame === "numberpuzzle" && <NumberPuzzleGame />}
			{currentGame === "sudoku" && <SudokuGame />}
			{currentGame === "hangman" && <HangmanGame />}
			{currentGame === "simonsays" && <SimonSaysGame />}
			{currentGame === "snake" && <SnakeGame />}
			{currentGame === "bingo" && <BingoGame />}
		</div>
	);
}

export default App;
