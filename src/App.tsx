import { useMemo, useState } from "react";

type Player = "X" | "O";
type SquareValue = Player | null;
type BoardState = SquareValue[];

type WinnerInfo = {
  winner: Player;
  line: number[];
};

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const newBoard = (): BoardState => Array<SquareValue>(9).fill(null);

function calculateWinner(squares: BoardState): WinnerInfo | null {
  for (const line of winningLines) {
    const [a, b, c] = line;

    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line };
    }
  }

  return null;
}

function canPlayerStillWin(squares: BoardState, player: Player) {
  return winningLines.some((line) =>
    line.every((index) => squares[index] === player || squares[index] === null),
  );
}

function hasPossibleWinner(squares: BoardState) {
  return canPlayerStillWin(squares, "X") || canPlayerStillWin(squares, "O");
}

function App() {
  const [squares, setSquares] = useState<BoardState>(newBoard);
  const [moveCount, setMoveCount] = useState(0);
  const [xWins, setXWins] = useState(0);
  const [oWins, setOWins] = useState(0);
  const [scoredRoundWinner, setScoredRoundWinner] = useState<Player | null>(
    null,
  );

  const xIsNext = moveCount % 2 === 0;
  const nextPlayer: Player = xIsNext ? "X" : "O";
  const winnerInfo = useMemo(() => calculateWinner(squares), [squares]);
  const isDraw =
    !winnerInfo && (!hasPossibleWinner(squares) || squares.every(Boolean));
  const activeLine = winnerInfo?.line ?? [];

  const status = winnerInfo
    ? `Player ${winnerInfo.winner} owns the grid`
    : isDraw
      ? "Draw round. No winning path left"
      : `Player ${nextPlayer}, make your move`;

  function handlePlay(squareIndex: number) {
    if (squares[squareIndex] || winnerInfo || isDraw) {
      return;
    }

    const nextSquares = squares.slice();
    nextSquares[squareIndex] = nextPlayer;
    const nextWinner = calculateWinner(nextSquares);

    setSquares(nextSquares);
    setMoveCount((count) => count + 1);

    if (nextWinner && !scoredRoundWinner) {
      setScoredRoundWinner(nextWinner.winner);
    }

    if (nextWinner?.winner === "X" && !scoredRoundWinner) {
      setXWins((wins) => wins + 1);
    }

    if (nextWinner?.winner === "O" && !scoredRoundWinner) {
      setOWins((wins) => wins + 1);
    }
  }

  function resetRound() {
    setSquares(newBoard());
    setMoveCount(0);
    setScoredRoundWinner(null);
  }

  function resetMatch() {
    resetRound();
    setXWins(0);
    setOWins(0);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#101117] px-4 py-5 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(252,211,77,0.18),transparent_26%),radial-gradient(circle_at_86%_18%,rgba(45,212,191,0.18),transparent_24%),linear-gradient(135deg,rgba(244,63,94,0.13),transparent_42%)]" />
      <div className="absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,#fb7185,#facc15,#2dd4bf,#a78bfa,#fb7185)]" />

      <section className="relative mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-5xl flex-col justify-center gap-4">
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-[#facc15]">
              Neon grid battle
            </p>
            <h1 className="mt-2 max-w-3xl text-4xl font-black leading-none text-white sm:text-5xl lg:text-6xl">
              #Chaicode Tic Tac Toe
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-80">
            <ScoreCard player="X" wins={xWins} tone="bg-[#fb7185]" />
            <ScoreCard player="O" wins={oWins} tone="bg-[#2dd4bf]" />
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
          <section className="mx-auto w-full max-w-[34rem] rounded-[1.5rem] border-4 border-black bg-[#fef3c7] p-3 shadow-[10px_10px_0_#000] sm:p-4">
            <div className="rounded-[1.1rem] border-4 border-black bg-[#1f2937] p-3 sm:p-4">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#facc15]">
                    Move {moveCount}
                  </p>
                  <p className="mt-1 text-lg font-black text-white sm:text-xl">
                    {status}
                  </p>
                </div>

                <div
                  className={`w-fit rounded-full border-4 border-black px-3 py-2 text-base font-black text-black shadow-[4px_4px_0_#000] ${
                    nextPlayer === "X" ? "bg-[#fb7185]" : "bg-[#2dd4bf]"
                  }`}
                >
                  {winnerInfo
                    ? `Winner ${winnerInfo.winner}`
                    : isDraw
                      ? "Draw"
                      : `${nextPlayer} turn`}
                </div>
              </div>

              <div className="mx-auto grid aspect-square w-full max-w-[26rem] grid-cols-3 gap-2 sm:gap-3">
                {squares.map((value, index) => (
                  <button
                    className={`group grid min-h-0 place-items-center rounded-2xl border-4 border-black text-4xl font-black shadow-[5px_5px_0_#000] transition duration-150 hover:-translate-y-1 hover:shadow-[7px_7px_0_#000] focus:outline-none focus:ring-4 focus:ring-white/80 sm:text-6xl lg:text-7xl ${
                      activeLine.includes(index)
                        ? "bg-[#facc15] text-black"
                        : value === "X"
                          ? "bg-[#fb7185] text-black"
                          : value === "O"
                            ? "bg-[#2dd4bf] text-black"
                            : "bg-white text-black hover:bg-[#c4b5fd]"
                    }`}
                    key={index}
                    onClick={() => handlePlay(index)}
                    type="button"
                    aria-label={`Square ${index + 1}${value ? ` contains ${value}` : ""}`}
                  >
                    <span className="transition group-hover:scale-110">
                      {value}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <aside className="rounded-[1.5rem] border-4 border-black bg-white p-4 text-black shadow-[10px_10px_0_#000]">
            <div className="flex flex-col gap-3">
              <button
                className="rounded-2xl border-4 border-black bg-[#a78bfa] px-4 py-3 text-base font-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000]"
                onClick={resetRound}
                type="button"
              >
                New Round
              </button>
              <button
                className="rounded-2xl border-4 border-black bg-[#facc15] px-4 py-3 text-base font-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000]"
                onClick={resetMatch}
                type="button"
              >
                Reset Match
              </button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function ScoreCard({
  player,
  wins,
  tone,
}: {
  player: Player;
  wins: number;
  tone: string;
}) {
  return (
    <div
      className={`rounded-2xl border-4 border-black ${tone} p-3 text-black shadow-[6px_6px_0_#000]`}
    >
      <p className="text-xs font-black uppercase tracking-[0.2em]">
        Player {player}
      </p>
      <p className="text-4xl font-black leading-none">{wins}</p>
    </div>
  );
}

export default App;
