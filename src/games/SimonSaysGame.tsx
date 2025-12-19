import { useState, useEffect } from "react";

const COLORS = [
	{ name: "red", emoji: "🔴", class: "color-red" },
	{ name: "blue", emoji: "🔵", class: "color-blue" },
	{ name: "green", emoji: "🟢", class: "color-green" },
	{ name: "yellow", emoji: "🟡", class: "color-yellow" },
];

export default function SimonSaysGame() {
	const [sequence, setSequence] = useState<number[]>([]);
	const [playerSequence, setPlayerSequence] = useState<number[]>([]);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isShowingSequence, setIsShowingSequence] = useState(false);
	const [activeColorIndex, setActiveColorIndex] = useState<number | null>(null);
	const [currentLevel, setCurrentLevel] = useState(1);
	const [gameOver, setGameOver] = useState(false);
	const [score, setScore] = useState(0);

	const initializeGame = () => {
		setSequence([]);
		setPlayerSequence([]);
		setIsPlaying(false);
		setIsShowingSequence(false);
		setCurrentLevel(1);
		setGameOver(false);
		setScore(0);
	};

	const addToSequence = () => {
		const newColor = Math.floor(Math.random() * COLORS.length);
		setSequence([...sequence, newColor]);
	};

	const startGame = () => {
		initializeGame();
		addToSequence();
		setIsPlaying(true);
		setTimeout(() => {
			showSequence();
		}, 500);
	};

	const showSequence = () => {
		setIsShowingSequence(true);
		setPlayerSequence([]);
		let index = 0;

		const showNext = () => {
			if (index < sequence.length) {
				setActiveColorIndex(sequence[index]);
				setTimeout(() => {
					setActiveColorIndex(null);
					index++;
					if (index < sequence.length) {
						setTimeout(showNext, 600);
					} else {
						setIsShowingSequence(false);
						setActiveColorIndex(null);
					}
				}, 500);
			}
		};

		showNext();
	};

	useEffect(() => {
		if (sequence.length > 0 && !isShowingSequence && playerSequence.length === 0) {
			// Auto-show sequence when new level starts
			setTimeout(() => {
				showSequence();
			}, 500);
		}
	}, [sequence.length]);

	const handleColorClick = (colorIndex: number) => {
		if (isShowingSequence || !isPlaying || gameOver) return;

		const newPlayerSequence = [...playerSequence, colorIndex];
		setPlayerSequence(newPlayerSequence);

		// Check if correct
		if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
			setGameOver(true);
			setIsPlaying(false);
			return;
		}

		// Check if sequence complete
		if (newPlayerSequence.length === sequence.length) {
			setScore((prev) => prev + sequence.length);
			setCurrentLevel((prev) => prev + 1);
			setPlayerSequence([]);
			setTimeout(() => {
				addToSequence();
			}, 500);
		}
	};


	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Simon Says</h1>
				<div className="game-stats">
					<p className="stat">Level: {currentLevel}</p>
					<p className="stat">Score: {score}</p>
				</div>
				{gameOver && (
					<div className="lose-message">
						😔 Game Over! You reached level {currentLevel}
					</div>
				)}
				{!isPlaying && !gameOver && (
					<p className="help-text-instruction">
						Watch the sequence and repeat it by clicking the colors!
					</p>
				)}
			</div>

			<div className="simon-container">
				<div className="simon-grid">
					{COLORS.map((color, index) => {
						const isActive = activeColorIndex === index;
						const isClickable = isPlaying && !isShowingSequence && !gameOver;

						return (
							<button
								key={color.name}
								className={`simon-button ${color.class} ${isActive ? "active" : ""} ${
									isClickable ? "clickable" : ""
								}`}
								onClick={() => handleColorClick(index)}
								type="button"
								disabled={!isClickable}
							>
								<span className="simon-emoji">{color.emoji}</span>
							</button>
						);
					})}
				</div>
			</div>

			<div className="game-footer">
				{!isPlaying && (
					<button className="reset-button" onClick={startGame} type="button">
						Start Game
					</button>
				)}
				{gameOver && (
					<button className="reset-button" onClick={initializeGame} type="button">
						Play Again
					</button>
				)}
				<p className="help-text">
					{isPlaying
						? "Watch the sequence, then click the colors in the same order!"
						: "Click Start to begin. Watch and remember the color sequence!"}
				</p>
			</div>
		</div>
	);
}

