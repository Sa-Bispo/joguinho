import { useEffect, useRef, useState } from 'react';

const cardImages = [
  '/image/1371a002-ef6a-4072-b60a-ea86c6e96e60.png',
  '/image/2c158264-a606-465c-b4c7-892515518b33.png',
  '/image/56d58702-fe5f-48c2-9c03-7670d95a9356.png',
  '/image/8a475d7c-3a24-4266-9edf-b357960d84c8.png',
  '/image/d1bc6af4-ac07-4298-8c47-f6880772382c.png',
  '/image/e6dc36fb-96ea-4444-aad2-5be7b70a9b3a.png'
];

const difficulties = [
  { key: 'easy', label: 'Fácil (4 cartas)', count: 2 },
  { key: 'normal', label: 'Normal (8 cartas)', count: 4 },
  { key: 'hard', label: 'Difícil (12 cartas)', count: 6 }
];

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createDeck(pairCount) {
  const deck = [];

  for (let i = 0; i < pairCount; i += 1) {
    const image = cardImages[i];
    deck.push({ id: `${i}-a`, pair: i, image });
    deck.push({ id: `${i}-b`, pair: i, image });
  }

  return shuffle(deck);
}

function App() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [pairsFound, setPairsFound] = useState(0);
  const [difficulty, setDifficulty] = useState('normal');
  const [timer, setTimer] = useState(0);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const timeoutRef = useRef(null);

  useEffect(() => {
    initGame(4, 'normal');
    return () => clearTimeout(timeoutRef.current);
  }, []);

  useEffect(() => {
    if (!started || ended) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setTimer((current) => current + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [started, ended]);

  function initGame(pairCount, level) {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setCards(createDeck(pairCount));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setPairsFound(0);
    setTimer(0);
    setStarted(false);
    setEnded(false);
    setDifficulty(level);
  }

  function handleDifficulty(pairCount, key) {
    initGame(pairCount, key);
  }

  function handleContinue() {
    setShowIntro(false);
    initGame(pairCount, difficulty);
  }

  function handleCardClick(card, index) {
    if (ended || flipped.includes(index) || matched.includes(card.id) || flipped.length === 2) {
      return;
    }

    if (!started) {
      setStarted(true);
    }

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((current) => current + 1);
      const firstCard = cards[nextFlipped[0]];
      const secondCard = cards[nextFlipped[1]];

      if (firstCard.pair === secondCard.pair) {
        setMatched((current) => [...current, firstCard.id, secondCard.id]);
        setPairsFound((current) => {
          const nextPairs = current + 1;
          if (nextPairs === cards.length / 2) {
            setEnded(true);
          }
          return nextPairs;
        });
        setFlipped([]);
      } else {
        timeoutRef.current = window.setTimeout(() => {
          setFlipped([]);
        }, 1000);
      }
    }
  }

  const pairCount = cards.length / 2 || 4;
  const columns = pairCount <= 2 ? 2 : 4;
  const formattedTimer = `${Math.floor(timer / 60)}m ${timer % 60}s`;

  return (
    <div className="app-shell">
      <div className="container">
        <header className="hero-card">
          <h1>Memória Visual 🌿</h1>
          <p>Jogue com as imagens da pasta <strong>imagine</strong> e encontre todos os pares.</p>
        </header>

        <section className="info-bar">
          <div className="info-item">
            <span>Movimentos</span>
            <strong className={moves ? 'value pulse' : 'value'}>{moves}</strong>
          </div>
          <div className="info-item">
            <span>Pares Encontrados</span>
            <strong className={pairsFound ? 'value pulse' : 'value'}>
              {pairsFound}/{pairCount}
            </strong>
          </div>
          <div className="info-item">
            <span>Tempo</span>
            <strong className="value">{timer}s</strong>
          </div>
        </section>

        <section className="game-board" style={{ gridTemplateColumns: `repeat(${columns}, minmax(120px, 1fr))` }}>
          {cards.map((card, index) => {
            const isFlipped = flipped.includes(index) || matched.includes(card.id);
            return (
              <button
                type="button"
                key={card.id}
                className={`card ${isFlipped ? 'flipped' : ''} ${matched.includes(card.id) ? 'matched' : ''}`}
                onClick={() => handleCardClick(card, index)}
                aria-label="Carta da memória"
              >
                <div className="card-inner">
                  <div className="card-face card-back">🔍</div>
                  <div
                    className="card-face card-front"
                    style={{ backgroundImage: `url(${card.image})` }}
                  />
                </div>
              </button>
            );
          })}
        </section>

        <section className="controls">
          <div className="difficulty-buttons">
            {difficulties.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`btn-difficulty ${difficulty === item.key ? 'active' : ''}`}
                onClick={() => handleDifficulty(item.count, item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button className="btn-restart" type="button" onClick={() => initGame(pairCount, difficulty)}>
            🔄 Reiniciar
          </button>
        </section>
      </div>

      {showIntro && (
        <div className="intro-overlay">
          <div className="intro-card">
            <h2>Bem-vindo(a)!</h2>
            <p>Criado por:</p>
            <ul className="intro-list">
              <li>Maria Passos</li>
              <li>Nataly Mendes</li>
              <li>Thainny Nascimento</li>
              <li>Paolla Santos</li>
              <li>Mariane D’arc</li>
            </ul>
            <button className="btn-restart intro-btn" type="button" onClick={handleContinue}>
              Continuar
            </button>
          </div>
        </div>
      )}

      {ended && (
        <div className="finish-modal-overlay">
          <div className="finish-modal">
            <div className="finish-header">
              <span>🎉</span>
              <h2>Parabéns!</h2>
            </div>
            <p>Você encontrou todos os pares.</p>

            <div className="finish-stats">
              <div className="finish-stat">
                <span>Movimentos</span>
                <strong>{moves}</strong>
              </div>
              <div className="finish-stat">
                <span>Tempo</span>
                <strong>{formattedTimer}</strong>
              </div>
              <div className="finish-stat">
                <span>Dificuldade</span>
                <strong>{difficulty === 'easy' ? 'Fácil' : difficulty === 'hard' ? 'Difícil' : 'Normal'}</strong>
              </div>
            </div>

            <button className="btn-restart" type="button" onClick={() => initGame(pairCount, difficulty)}>
              Jogar de novo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
