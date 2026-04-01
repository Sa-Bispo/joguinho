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

/* ── Win2k window chrome button ── */
function WinButton({ label, title }) {
  return (
    <button
      type="button"
      title={title}
      style={{
        width: 16,
        height: 14,
        background: '#d4d0c8',
        borderTop: '2px solid #ffffff',
        borderLeft: '2px solid #ffffff',
        borderBottom: '2px solid #404040',
        borderRight: '2px solid #404040',
        boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
        display: 'grid',
        placeItems: 'center',
        fontSize: 9,
        fontWeight: 'bold',
        fontFamily: 'Tahoma, Arial, sans-serif',
        color: '#000',
        cursor: 'default',
        padding: 0,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {label}
    </button>
  );
}

/* ── Shared title bar ── */
function TitleBar({ title, icon = '🎮' }) {
  return (
    <div
      style={{
        background: 'linear-gradient(to right, #000080, #1084d0)',
        color: '#fff',
        padding: '3px 4px 3px 6px',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        userSelect: 'none',
      }}
    >
      <span style={{ fontSize: 12, lineHeight: 1 }}>{icon}</span>
      <span style={{ flex: 1, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {title}
      </span>
      <div style={{ display: 'flex', gap: 2, marginLeft: 4 }}>
        <WinButton label="—" title="Minimizar" />
        <WinButton label="□" title="Maximizar" />
        <WinButton label="✕" title="Fechar" />
      </div>
    </div>
  );
}

/* ── Separator line ── */
function Separator() {
  return (
    <div style={{ margin: '4px 8px', borderTop: '1px solid #808080', borderBottom: '1px solid #ffffff' }} />
  );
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
    if (!started || ended) return undefined;
    const interval = window.setInterval(() => {
      setTimer((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [started, ended]);

  function initGame(pairCount, level) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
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
    initGame(4, 'normal');
  }

  function handleCardClick(card, index) {
    if (ended || flipped.includes(index) || matched.includes(card.id) || flipped.length === 2) return;
    if (!started) setStarted(true);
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
          if (nextPairs === cards.length / 2) setEnded(true);
          return nextPairs;
        });
        setFlipped([]);
      } else {
        timeoutRef.current = window.setTimeout(() => setFlipped([]), 1000);
      }
    }
  }

  const pairCount = cards.length / 2 || 4;
  const columns = pairCount <= 2 ? 2 : 4;
  const formattedTimer = `${Math.floor(timer / 60)}m ${timer % 60}s`;

  return (
    <div className="app-shell">
      <div className="container">

        {/* ── Title bar ── */}
        <header className="hero-card">
          <span style={{ fontSize: 13, lineHeight: 1 }}>🃏</span>
          <h1>Memória Visual – Jogo de Pares</h1>
          <p style={{ marginLeft: 8 }}>pasta: <em>imagine</em></p>
          <div style={{ display: 'flex', gap: 2, marginLeft: 'auto' }}>
            <WinButton label="—" title="Minimizar" />
            <WinButton label="□" title="Maximizar" />
            <WinButton label="✕" title="Fechar" />
          </div>
        </header>

        {/* ── Menu bar ── */}
        <div style={{
          display: 'flex',
          gap: 0,
          padding: '2px 4px',
          background: '#d4d0c8',
          borderBottom: '1px solid #808080',
          fontSize: 11,
        }}>
          {['Arquivo', 'Jogo', 'Dificuldade', 'Ajuda'].map((item) => (
            <button
              key={item}
              type="button"
              style={{
                background: 'transparent',
                border: 'none',
                padding: '2px 8px',
                cursor: 'default',
                fontSize: 11,
                color: '#000',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#000080';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#000';
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div style={{
          display: 'flex',
          gap: 4,
          padding: '4px 8px',
          background: '#d4d0c8',
          borderBottom: '2px solid #808080',
          alignItems: 'center',
        }}>
          <button
            type="button"
            onClick={() => initGame(pairCount, difficulty)}
            style={{
              background: '#d4d0c8',
              borderTop: '2px solid #ffffff',
              borderLeft: '2px solid #ffffff',
              borderBottom: '2px solid #404040',
              borderRight: '2px solid #404040',
              boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
              padding: '2px 10px',
              fontSize: 11,
              cursor: 'pointer',
              height: 22,
            }}
          >
            🔄 Novo Jogo
          </button>
          <div style={{ width: 1, height: 18, background: '#808080', margin: '0 2px' }} />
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

        {/* ── Stats info bar ── */}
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

        {/* ── Game board ── */}
        <section
          className="game-board"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(80px, 1fr))` }}
        >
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

        {/* ── Controls row ── */}
        <section className="controls">
          <div className="difficulty-buttons">
            <span style={{ fontSize: 11, color: '#000', marginRight: 4 }}>Dificuldade:</span>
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

        {/* ── Status bar ── */}
        <div style={{
          display: 'flex',
          gap: 0,
          borderTop: '2px solid #808080',
          background: '#d4d0c8',
          padding: '2px 0',
        }}>
          <div style={{
            flex: 1,
            padding: '2px 8px',
            fontSize: 11,
            borderRight: '2px solid #808080',
            borderLeft: '2px solid #dfdfdf',
            borderTop: '1px solid #808080',
            borderBottom: '1px solid #dfdfdf',
            margin: '0 2px',
          }}>
            {ended ? '✅ Jogo concluído!' : started ? '▶ Jogando...' : '⏸ Pronto'}
          </div>
          <div style={{
            padding: '2px 8px',
            fontSize: 11,
            borderRight: '2px solid #808080',
            borderLeft: '2px solid #dfdfdf',
            borderTop: '1px solid #808080',
            borderBottom: '1px solid #dfdfdf',
            margin: '0 2px',
            whiteSpace: 'nowrap',
          }}>
            {pairsFound}/{pairCount} pares
          </div>
          <div style={{
            padding: '2px 8px',
            fontSize: 11,
            borderRight: '2px solid #808080',
            borderLeft: '2px solid #dfdfdf',
            borderTop: '1px solid #808080',
            borderBottom: '1px solid #dfdfdf',
            margin: '0 2px',
            whiteSpace: 'nowrap',
          }}>
            ⏱ {timer}s
          </div>
        </div>
      </div>

      {/* ── Intro dialog ── */}
      {showIntro && (
        <div className="intro-overlay">
          <div className="intro-card">
            <h2>Memória Visual</h2>
            <p>Este jogo foi criado por:</p>
            <ul className="intro-list">
              <li>Maria Passos</li>
              <li>Nataly Mendes</li>
              <li>Thainny Nascimento</li>
              <li>Paolla Santos</li>
              <li>Mariane D&apos;arc</li>
            </ul>
            <div style={{ textAlign: 'center' }}>
              <button className="btn-restart intro-btn" type="button" onClick={handleContinue}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Finish dialog ── */}
      {ended && (
        <div className="finish-modal-overlay">
          <div className="finish-modal">
            <div className="finish-header">
              <span>🎉</span>
              <h2>Parabéns! – Memória Visual</h2>
              <div style={{ display: 'flex', gap: 2, marginLeft: 'auto' }}>
                <WinButton label="✕" title="Fechar" />
              </div>
            </div>

            <p>Você encontrou todos os pares. Excelente trabalho!</p>

            <Separator />

            <div className="finish-stats">
              <div className="finish-stat">
                <span>Movimentos</span>
                <strong>{moves}</strong>
              </div>
              <div className="finish-stat">
                <span>Tempo total</span>
                <strong>{formattedTimer}</strong>
              </div>
              <div className="finish-stat">
                <span>Dificuldade</span>
                <strong>{difficulty === 'easy' ? 'Fácil' : difficulty === 'hard' ? 'Difícil' : 'Normal'}</strong>
              </div>
            </div>

            <Separator />

            <div style={{ display: 'flex', justifyContent: 'center', padding: '4px 0 12px' }}>
              <button className="btn-restart" type="button" onClick={() => initGame(pairCount, difficulty)}>
                Jogar de novo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
