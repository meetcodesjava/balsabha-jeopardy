import { useState, useEffect, useRef } from "react";
import data from "./data/questions.json";
import {
  playClick,
  playReveal,
  playSelect,
  playCorrect,
  playWrong,
  playTick,
  playTimeout,
} from "./utils/sounds";

const QUESTION_TIME = 30;

const demoQuestions = [
  {
    points: "DEMO",
    question: "This is a practice question. Which colour is the sky on a clear day?",
    options: ["Blue", "Green", "Red", "Black"],
    answer: "Blue",
  },
  {
    points: "DEMO",
    question: "This is a practice question. How many days are there in a week?",
    options: ["5", "6", "7", "8"],
    answer: "7",
  },
];

function App() {
  const [selected, setSelected] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [isPaused, setIsPaused] = useState(false);
  const [visited, setVisited] = useState({});
  const timerRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem("visited");
    if (saved) {
      setVisited(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("visited", JSON.stringify(visited));
  }, [visited]);

  const revealAnswer = (timedOut = false) => {
    clearInterval(timerRef.current);
    setShowAnswer(true);

    if (selected) {
      const question = selected.demo
        ? demoQuestions[selected.questionIndex]
        : data.categories[selected.categoryIndex].questions[selected.questionIndex];
      const isCorrect =
        selectedOption !== null && question.options[selectedOption] === question.answer;

      if (timedOut || selectedOption === null || !isCorrect) {
        playWrong();
      } else {
        playCorrect();
      }
    }
  };

  // Countdown timer for the whole duration a question is open
  useEffect(() => {
    if (!selected || showAnswer || isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          revealAnswer(true);
          return 0;
        }
        if (prev <= 6) {
          playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, showAnswer, isPaused]);

  // Keyboard + Fullscreen controls
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
        } else {
          document.exitFullscreen();
        }
      }

      if (!selected) return;

      if (["1", "2", "3", "4"].includes(e.key) && showOptions && !showAnswer) {
        const idx = Number(e.key) - 1;
        const question = selected.demo
          ? demoQuestions[selected.questionIndex]
          : data.categories[selected.categoryIndex].questions[selected.questionIndex];
        if (idx < question.options.length) {
          playSelect();
          setSelectedOption(idx);
        }
      }

      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();

        if (!showOptions) {
          playReveal();
          setShowOptions(true);
        } else if (!showAnswer) {
          revealAnswer(false);
        }
      }

      if (e.key === "Escape") {
        backToBoard();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, showOptions, showAnswer, selectedOption]);

  const backToBoard = () => {
    clearInterval(timerRef.current);
    setSelected(null);
    setShowOptions(false);
    setShowAnswer(false);
    setSelectedOption(null);
    setTimeLeft(QUESTION_TIME);
    setIsPaused(false);
  };

  const startDemo = (index = 0) => {
    playClick();
    setSelected({ demo: true, questionIndex: index });
    setShowOptions(false);
    setShowAnswer(false);
    setSelectedOption(null);
    setTimeLeft(QUESTION_TIME);
    setIsPaused(false);
  };

  const resetGame = () => {
    const confirmed = window.confirm(
      "Reset the game? This will clear all answered questions."
    );
    if (!confirmed) return;
    setVisited({});
    localStorage.removeItem("visited");
  };

  const colors = [
    "from-blue-500 to-indigo-700",
    "from-fuchsia-500 to-purple-700",
    "from-pink-500 to-rose-700",
    "from-violet-500 to-blue-700",
    "from-indigo-500 to-fuchsia-700",
  ];

  const cosmicBg =
    "bg-[radial-gradient(circle_at_15%_15%,rgba(236,72,153,0.3),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(59,130,246,0.3),transparent_55%),radial-gradient(circle_at_center,_#241347,_#060414_75%)]";

  // ================= QUESTION VIEW =================
  if (selected) {
    const { questionIndex } = selected;
    const question = selected.demo
      ? demoQuestions[questionIndex]
      : data.categories[selected.categoryIndex].questions[questionIndex];
    const categoryLabel = selected.demo
      ? "Practice Round"
      : data.categories[selected.categoryIndex].name;

    let timerColor = "text-green-400";
    if (timeLeft <= 15 && timeLeft > 6) timerColor = "text-yellow-400";
    if (timeLeft <= 6) timerColor = "text-red-500";

    return (
      <div className={`min-h-screen flex items-center justify-center text-white p-6 ${cosmicBg} animate-fadeIn`}>
        <div className="relative bg-[#140b2e]/90 p-10 rounded-2xl border border-fuchsia-400/20 shadow-[0_0_40px_rgba(0,0,0,0.9)] max-w-3xl w-full text-center">
          <h2 className="text-xs tracking-widest uppercase text-fuchsia-300/70 mb-2">
            {categoryLabel}
          </h2>

          <h1 className="jeopardy-points text-5xl mb-3">{question.points}</h1>

          {!showAnswer && (
            <div className="flex items-center justify-center gap-3 mb-4">
              <div
                className={`text-3xl font-extrabold tabular-nums ${timerColor} ${
                  timeLeft <= 6 && !isPaused ? "animate-pulse" : ""
                }`}
              >
                ⏱ {isPaused ? "Paused" : `${timeLeft}s`}
              </div>
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="px-3 py-1 text-sm rounded-lg bg-[#1f1147] border border-fuchsia-400/30 text-fuchsia-300 hover:bg-fuchsia-950 transition"
              >
                {isPaused ? "▶ Resume" : "⏸ Pause"}
              </button>
            </div>
          )}

          <p className="text-xl mb-8 leading-relaxed">{question.question}</p>

          {!showOptions && (
            <button
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-fuchsia-600 shadow-[0_0_15px_rgba(168,85,247,0.6)] hover:scale-105 active:scale-95 transition"
              onClick={() => {
                playReveal();
                setShowOptions(true);
              }}
            >
              Show Options
            </button>
          )}

          {showOptions && (
            <div className="space-y-3 mt-2">
              {question.options.map((opt, i) => {
                const isSelected = selectedOption === i;
                const isCorrectOpt = opt === question.answer;

                let optionClasses =
                  "p-3 rounded-lg border animate-fadeIn transition ";

                if (showAnswer) {
                  if (isCorrectOpt) {
                    optionClasses +=
                      "bg-green-600/30 border-green-400 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.5)]";
                  } else if (isSelected) {
                    optionClasses +=
                      "bg-red-600/30 border-red-400 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.5)]";
                  } else {
                    optionClasses += "bg-[#140b2e] border-white/10 opacity-60";
                  }
                } else {
                  optionClasses += isSelected
                    ? "bg-fuchsia-600/30 border-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.5)] cursor-pointer"
                    : "bg-[#140b2e] border-white/10 hover:border-fuchsia-400/50 cursor-pointer";
                }

                return (
                  <div
                    key={i}
                    className={optionClasses}
                    onClick={() => {
                      if (showAnswer) return;
                      playSelect();
                      setSelectedOption(i);
                    }}
                  >
                    {opt}
                  </div>
                );
              })}
            </div>
          )}

          {showOptions && !showAnswer && (
            <button
              className="mt-6 px-6 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-700 shadow-[0_0_15px_rgba(34,197,94,0.6)] hover:scale-105 active:scale-95 transition"
              onClick={() => revealAnswer(false)}
            >
              Show Answer
            </button>
          )}

          {showAnswer && (
            <h3 className="mt-6 text-2xl font-bold text-blue-300 drop-shadow-[0_0_10px_rgba(96,165,250,0.8)] animate-fadeIn">
              Correct Answer: {question.answer}
            </h3>
          )}

          <div className="mt-10 flex items-center justify-center gap-3">
            {selected.demo && showAnswer && questionIndex < demoQuestions.length - 1 && (
              <button
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-fuchsia-600 shadow-[0_0_15px_rgba(168,85,247,0.6)] hover:scale-105 active:scale-95 transition"
                onClick={() => startDemo(questionIndex + 1)}
              >
                Next Practice Question
              </button>
            )}
            <button
              className="px-6 py-2 rounded-lg bg-red-700 hover:bg-red-800 active:scale-95 transition"
              onClick={backToBoard}
            >
              {selected.demo ? "Finish Practice" : "Back to Board"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= BOARD VIEW =================
  return (
    <div className={`min-h-screen text-white p-6 ${cosmicBg} animate-fadeIn`}>
      <div className="flex justify-end gap-3 max-w-7xl mx-auto mb-2">
        <button
          onClick={() => startDemo(0)}
          className="px-4 py-1.5 text-sm rounded-lg bg-[#140b2e] border border-blue-400/30 text-blue-300 hover:bg-blue-950 transition"
        >
          ▶ Try Demo Question
        </button>
        <button
          onClick={resetGame}
          className="px-4 py-1.5 text-sm rounded-lg bg-[#140b2e] border border-fuchsia-400/30 text-fuchsia-300 hover:bg-fuchsia-950 transition"
        >
          ↺ Reset Game
        </button>
      </div>

      <div className="text-center mb-2 text-fuchsia-300/80 text-sm tracking-widest uppercase">
        Jay Swaminarayan Das Na Das Banavsoji
      </div>

      <h1 className="jeopardy-title text-7xl text-center mb-12">
        BAL SABHA QUIZ
      </h1>

      <div className="grid grid-cols-5 gap-6 max-w-7xl mx-auto">
        {data.categories.map((category, i) => (
          <div
            key={i}
            className="bg-[#140b2e]/90 rounded-2xl p-4 border border-fuchsia-400/20 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-sm"
          >
            <h2 className="text-center text-xs tracking-wider uppercase mb-4 text-fuchsia-300/70">
              {category.name}
            </h2>

            {category.questions.map((q, j) => {
              const key = `${i}-${j}`;
              const isVisited = visited[key];

              return (
                <div
                  key={j}
                  onClick={() => {
                    playClick();

                    setSelected({ categoryIndex: i, questionIndex: j });
                    setShowOptions(false);
                    setShowAnswer(false);
                    setSelectedOption(null);
                    setTimeLeft(QUESTION_TIME);
                    setIsPaused(false);

                    setVisited((prev) => ({
                      ...prev,
                      [key]: true,
                    }));
                  }}
                  className={`
                    jeopardy-tile
                    mb-3 py-4 text-center rounded-xl cursor-pointer
                    text-xl text-white
                    transition-all duration-300
                    relative overflow-hidden
                    ${
                      isVisited
                        ? "opacity-30"
                        : "hover:scale-105 active:scale-95"
                    }
                    bg-gradient-to-r ${colors[i]}
                    before:absolute before:inset-0 before:rounded-xl
                    before:bg-white/10 before:blur-md before:opacity-0
                    hover:before:opacity-100
                    shadow-[0_0_10px_rgba(255,255,255,0.15)]
                    hover:shadow-[0_0_25px_rgba(255,255,255,0.4)]
                  `}
                >
                  {q.points}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
