import { useState, useEffect } from "react";

const WORDS = [
	"CAT",
	"DOG",
	"BIRD",
	"FISH",
	"TREE",
	"SUN",
	"MOON",
	"STAR",
	"BOOK",
	"CAKE",
	"HOUSE",
	"FLOWER",
	"OCEAN",
	"MOUNTAIN",
	"GARDEN",
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function HangmanGame() {
	const [word, setWord] = useState("");
	const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
	const [wrongGuesses, setWrongGuesses] = useState(0);
	const [gameWon, setGameWon] = useState(false);
	const [gameLost, setGameLost] = useState(false);
	const maxWrongGuesses = 6;

	const initializeGame = () => {
		const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)];
		setWord(randomWord);
		setGuessedLetters([]);
		setWrongGuesses(0);
		setGameWon(false);
		setGameLost(false);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		if (!word) return;

		const allLettersGuessed = word
			.split("")
			.every((letter) => guessedLetters.includes(letter));

		if (allLettersGuessed && word.length > 0) {
			setGameWon(true);
		}

		if (wrongGuesses >= maxWrongGuesses) {
			setGameLost(true);
		}
	}, [guessedLetters, wrongGuesses, word]);

	const handleLetterClick = (letter: string) => {
		if (guessedLetters.includes(letter) || gameWon || gameLost) return;

		setGuessedLetters([...guessedLetters, letter]);

		if (!word.includes(letter)) {
			setWrongGuesses((prev) => prev + 1);
		}
	};

	const displayWord = () => {
		return word
			.split("")
			.map((letter) => (guessedLetters.includes(letter) ? letter : "_"))
			.join(" ");
	};

	const getHangmanDrawing = () => {
		const parts = [
			<div key="base" className="hangman-part">___</div>,
		];

		if (wrongGuesses >= 1) {
			parts.push(<div key="pole" className="hangman-part">|</div>);
		}
		if (wrongGuesses >= 2) {
			parts.push(<div key="beam" className="hangman-part">---</div>);
		}
		if (wrongGuesses >= 3) {
			parts.push(<div key="rope" className="hangman-part">|</div>);
		}
		if (wrongGuesses >= 4) {
			parts.push(<div key="head" className="hangman-part">O</div>);
		}
		if (wrongGuesses >= 5) {
			parts.push(<div key="body" className="hangman-part">|</div>);
		}
		if (wrongGuesses >= 6) {
			parts.push(
				<div key="legs" className="hangman-part">
					/ \
				</div>,
			);
		}

		return parts;
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Hangman</h1>
				<div className="game-stats">
					<p className="stat">Wrong Guesses: {wrongGuesses} / {maxWrongGuesses}</p>
				</div>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You guessed the word: {word}! 🎉
					</div>
				)}
				{gameLost && (
					<div className="lose-message">
						😔 Game Over! The word was: {word}
					</div>
				)}
			</div>

			<div className="hangman-container">
				<div className="hangman-drawing">
					{getHangmanDrawing()}
				</div>
				<div className="word-display">
					{displayWord()}
				</div>
			</div>

			<div className="alphabet-container">
				<div className="alphabet-grid">
					{ALPHABET.map((letter) => {
						const isGuessed = guessedLetters.includes(letter);
						const isWrong = isGuessed && !word.includes(letter);
						const isCorrect = isGuessed && word.includes(letter);

						return (
							<button
								key={letter}
								className={`alphabet-button ${isCorrect ? "correct" : ""} ${
									isWrong ? "wrong" : ""
								}`}
								onClick={() => handleLetterClick(letter)}
								type="button"
								disabled={isGuessed || gameWon || gameLost}
							>
								{letter}
							</button>
						);
					})}
				</div>
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Click letters to guess the word. You have {maxWrongGuesses} wrong guesses allowed!
				</p>
			</div>
		</div>
	);
}

