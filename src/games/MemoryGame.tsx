import { useState, useEffect } from "react";

type Card = {
	id: number;
	value: string;
	flipped: boolean;
	matched: boolean;
};

const EMOJI_PAIRS = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"];

export default function MemoryGame() {
	const [cards, setCards] = useState<Card[]>([]);
	const [flippedCards, setFlippedCards] = useState<number[]>([]);
	const [moves, setMoves] = useState(0);
	const [gameWon, setGameWon] = useState(false);

	const initializeGame = () => {
		const cardValues = [...EMOJI_PAIRS, ...EMOJI_PAIRS];
		const shuffled = cardValues.sort(() => Math.random() - 0.5);
		
		const newCards: Card[] = shuffled.map((value, index) => ({
			id: index,
			value,
			flipped: false,
			matched: false,
		}));

		setCards(newCards);
		setFlippedCards([]);
		setMoves(0);
		setGameWon(false);
	};

	useEffect(() => {
		initializeGame();
	}, []);

	useEffect(() => {
		if (cards.length > 0 && cards.every((card) => card.matched)) {
			setGameWon(true);
		}
	}, [cards]);

	const handleCardClick = (cardId: number) => {
		const card = cards[cardId];
		
		if (card.flipped || card.matched || flippedCards.length >= 2 || gameWon) {
			return;
		}

		const newCards = [...cards];
		newCards[cardId].flipped = true;
		setCards(newCards);

		const newFlipped = [...flippedCards, cardId];
		setFlippedCards(newFlipped);

		if (newFlipped.length === 2) {
			setMoves((prev) => prev + 1);
			
			const [firstId, secondId] = newFlipped;
			const firstCard = newCards[firstId];
			const secondCard = newCards[secondId];

			if (firstCard.value === secondCard.value) {
				setTimeout(() => {
					setCards((prevCards) =>
						prevCards.map((c) =>
							c.id === firstId || c.id === secondId
								? { ...c, matched: true, flipped: true }
								: c,
						),
					);
					setFlippedCards([]);
				}, 500);
			} else {
				setTimeout(() => {
					setCards((prevCards) =>
						prevCards.map((c) =>
							c.id === firstId || c.id === secondId
								? { ...c, flipped: false }
								: c,
						),
					);
					setFlippedCards([]);
				}, 1000);
			}
		}
	};

	return (
		<div className="game-wrapper">
			<div className="game-header">
				<h1 className="game-title">Memory Cards</h1>
				<div className="game-stats">
					<p className="stat">Moves: {moves}</p>
					<p className="stat">
						Matched: {cards.filter((c) => c.matched).length / 2} / {EMOJI_PAIRS.length}
					</p>
				</div>
				{gameWon && (
					<div className="win-message">
						🎉 Congratulations! You won in {moves} moves! 🎉
					</div>
				)}
			</div>

			<div className="memory-grid">
				{cards.map((card) => (
					<button
						key={card.id}
						className={`memory-card ${card.flipped ? "flipped" : ""} ${
							card.matched ? "matched" : ""
						}`}
						onClick={() => handleCardClick(card.id)}
						type="button"
						disabled={card.matched || gameWon}
					>
						<div className="card-front">?</div>
						<div className="card-back">{card.value}</div>
					</button>
				))}
			</div>

			<div className="game-footer">
				<button className="reset-button" onClick={initializeGame} type="button">
					New Game
				</button>
				<p className="help-text">
					Click cards to flip them. Match pairs to win!
				</p>
			</div>
		</div>
	);
}

