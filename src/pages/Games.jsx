import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PIECE_UNICODE = {
  'k': '♔', 'q': '♕', 'r': '♖', 'b': '♗', 'n': '♘', 'p': '♙',
  'K': '♚', 'Q': '♛', 'R': '♜', 'B': '♝', 'N': '♞', 'P': '♟'
};

export default function Games() {
  const { t } = useTranslation();
  const [activeGame, setActiveGame] = useState('chess');
  const [board, setBoard] = useState(INITIAL_FEN.split(' ')[0].split('/'));
  const [turn, setTurn] = useState('w');
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [quizQuestion, setQuizQuestion] = useState(null);
  const [moveHistory, setMoveHistory] = useState([]);

  const games = [
    { id: 'chess', title: t('games.chess'), desc: t('games.chessDesc'), icon: '♟' },
    { id: 'puzzle', title: t('games.puzzle'), desc: t('games.puzzleDesc'), icon: '🧩' },
    { id: 'classifier', title: t('games.classifier'), desc: t('games.classifierDesc'), icon: '🖼' }
  ];

  const parseBoard = (fen) => {
    const rows = fen.split('/');
    return rows.map(row => {
      const squares = [];
      for (const char of row) {
        if (parseInt(char)) {
          for (let i = 0; i < parseInt(char); i++) squares.push(null);
        } else {
          squares.push(char);
        }
      }
      return squares;
    });
  };

  const getPieceColor = (piece) => piece === piece.toUpperCase() ? 'w' : 'b';

  const generateLegalMoves = (fromRow, fromCol) => {
    const piece = board[fromRow][fromCol];
    if (!piece) return [];
    const color = getPieceColor(piece);
    if (color !== turn) return [];

    const moves = [];
    const pieceType = piece.toLowerCase();
    const dir = color === 'w' ? -1 : 1;

    const addMove = (r, c) => {
      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const target = board[r][c];
        if (!target || getPieceColor(target) !== color) {
          moves.push({ row: r, col: c });
        }
      }
    };

    if (pieceType === 'p') {
      if (!board[fromRow + dir]?.[fromCol]) {
        addMove(fromRow + dir, fromCol);
        const startRow = color === 'w' ? 6 : 1;
        if (fromRow === startRow && !board[fromRow + 2 * dir]?.[fromCol]) {
          addMove(fromRow + 2 * dir, fromCol);
        }
      }
      [-1, 1].forEach(dc => {
        const target = board[fromRow + dir]?.[fromCol + dc];
        if (target && getPieceColor(target) !== color) addMove(fromRow + dir, fromCol + dc);
      });
    } else if (pieceType === 'n') {
      [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr,dc]) => addMove(fromRow+dr, fromCol+dc));
    } else if (pieceType === 'b') {
      [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr,dc]) => {
        for(let i=1;i<8;i++){ const r=fromRow+dr*i,c=fromCol+dc*i; if(r<0||r>7||c<0||c>7)break; addMove(r,c); if(board[r][c])break; }
      });
    } else if (pieceType === 'r') {
      [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => {
        for(let i=1;i<8;i++){ const r=fromRow+dr*i,c=fromCol+dc*i; if(r<0||r>7||c<0||c>7)break; addMove(r,c); if(board[r][c])break; }
      });
    } else if (pieceType === 'q') {
      [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => {
        for(let i=1;i<8;i++){ const r=fromRow+dr*i,c=fromCol+dc*i; if(r<0||r>7||c<0||c>7)break; addMove(r,c); if(board[r][c])break; }
      });
    } else if (pieceType === 'k') {
      [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr,dc]) => addMove(fromRow+dr, fromCol+dc));
    }
    return moves;
  };

  const makeMove = async (fromRow, fromCol, toRow, toCol) => {
    if (loading) return;
    setLoading(true);

    if (activeGame === 'chess') {
      try {
        const res = await api.post('/api/games/chess/move', { from: [fromRow, fromCol], to: [toRow, toCol], fen: board.map(r => r.map(p => p || '1').join('')).join('/') + ' ' + turn });
        if (res.data.success) {
          setBoard(parseBoard(res.data.fen.split(' ')[0]));
          setTurn(res.data.turn);
          setMoveHistory(prev => [...prev, res.data.move]);
          if (res.data.gameOver) {
            setGameOver(true);
            setResult(res.data.result);
          }
        } else if (res.data.quiz) {
          setQuizQuestion(res.data.quiz);
        }
      } catch (err) {
        console.error('Move failed:', err);
      }
    }
    setLoading(false);
  };

  const handleSquareClick = (row, col) => {
    if (gameOver || loading) return;

    if (selectedSquare) {
      const [sr, sc] = selectedSquare;
      const isLegal = legalMoves.some(m => m.row === row && m.col === col);
      if (isLegal) {
        makeMove(sr, sc, row, col);
      }
      setSelectedSquare(null);
      setLegalMoves([]);
    } else {
      const piece = board[row][col];
      if (piece && getPieceColor(piece) === turn) {
        setSelectedSquare([row, col]);
        setLegalMoves(generateLegalMoves(row, col));
      }
    }
  };

  const handleQuizAnswer = async (answer) => {
    if (!quizQuestion) return;
    try {
      const res = await api.post('/api/games/chess/quiz', { questionId: quizQuestion.id, answer });
      if (res.data.correct) {
        makeMove(...quizQuestion.move.from, ...quizQuestion.move.to);
      } else {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    } catch (err) {
      console.error('Quiz failed:', err);
    } finally {
      setQuizQuestion(null);
    }
  };

  const resetGame = () => {
    setBoard(parseBoard(INITIAL_FEN.split(' ')[0]));
    setTurn('w');
    setSelectedSquare(null);
    setLegalMoves([]);
    setGameOver(false);
    setResult(null);
    setMoveHistory([]);
  };

  const files = 'abcdefgh';
  const ranks = '87654321';

  if (activeGame !== 'chess') {
    return (
      <div className="container">
        <div className="card text-center py-12">
          <h2 className="text-2xl font-bold mb-4">{t(`games.${activeGame}`)}</h2>
          <p className="text-[var(--text-secondary)] mb-6">{t(`games.${activeGame}Desc`)}</p>
          <p className="text-[var(--text-muted)]">Coming soon...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('games.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('games.subtitle')}</p>
      </header>

      <div className="mb-6 flex gap-2">
        {games.map(g => (
          <button
            key={g.id}
            onClick={() => { setActiveGame(g.id); resetGame(); }}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeGame === g.id ? 'bg-[var(--accent)] text-black' : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            <span className="text-xl mr-2">{g.icon}</span>
            {g.title}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <aside className="lg:col-span-1">
          <div className="card">
            <h3 className="font-semibold mb-4">{t('games.chess')}</h3>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">{turn === 'w' ? 'White' : 'Black'} {t('games.yourTurn')}</span>
                <span className="font-mono text-[var(--accent)]">{moveHistory.length} moves</span>
              </div>
              {quizQuestion && (
                <div className="p-3 rounded-lg bg-[var(--warning-muted)] border border-[var(--warning)]">
                  <p className="font-medium text-[var(--warning)] mb-2">{quizQuestion.question}</p>
                  <div className="flex gap-2">
                    {quizQuestion.options.map((opt, i) => (
                      <button key={i} onClick={() => handleQuizAnswer(opt)} className="btn btn-secondary flex-1 text-sm">{opt}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="h-64 overflow-y-auto font-mono text-sm">
              {moveHistory.map((move, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-[var(--text-muted)] w-8">{Math.floor(i/2)+1}.</span>
                  <span>{move.white}</span>
                  <span className="ml-2">{move.black || ''}</span>
                </div>
              ))}
            </div>
            <button onClick={resetGame} className="btn btn-secondary w-full mt-4">{t('common.reset')}</button>
          </div>
        </aside>

        <main className="lg:col-span-2">
          <div className="card">
            <div className="relative">
              <div className="grid grid-cols-8 gap-0" style={{ width: '480px', height: '480px' }}>
                {ranks.split('').map((rank, r) => (
                  <React.Fragment key={rank}>
                    {files.split('').map((file, c) => {
                      const isLight = (r + c) % 2 === 0;
                      const isSelected = selectedSquare && selectedSquare[0] === r && selectedSquare[1] === c;
                      const isLegal = legalMoves.some(m => m.row === r && m.col === c);
                      const piece = board[r][c];

                      return (
                        <button
                          key={`${rank}${file}`}
                          onClick={() => handleSquareClick(r, c)}
                          disabled={gameOver || loading}
                          className={`relative aspect-square flex items-center justify-center text-4xl transition ${
                            isLight ? 'bg-amber-100 dark:bg-amber-900' : 'bg-amber-300 dark:bg-amber-700'
                          } ${isSelected ? 'ring-2 ring-[var(--accent)]' : ''} ${isLegal ? 'bg-[var(--accent)]/30' : ''}`}
                          style={{ backgroundColor: isLight ? '#f0d9b5' : '#b58863' }}
                        >
                          {piece && PIECE_UNICODE[piece]}
                          {isLegal && !piece && <div className="w-3 h-3 rounded-full bg-[var(--accent)]/50" />}
                        </button>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
              {gameOver && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-10">
                  <div className="bg-[var(--bg-card)] p-8 rounded-xl text-center max-w-md mx-4">
                    <h2 className="text-2xl font-bold mb-2">{result === 'white' ? 'White Wins!' : result === 'black' ? 'Black Wins!' : 'Draw!'}</h2>
                    <p className="text-[var(--text-secondary)] mb-4">{t(`games.${result === 'draw' ? 'draw' : 'checkmate'}`)}</p>
                    <button onClick={resetGame} className="btn btn-primary">{t('common.start')}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}