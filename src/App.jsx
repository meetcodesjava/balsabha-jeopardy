import { useState, useEffect } from "react";
import data from "./data/questions.json";

import clickSound from "./assets/click.mp3";
import revealSound from "./assets/reveal.mp3";

function App() {
  const [selected, setSelected] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [visited, setVisited] = useState({});

  const clickAudio = new Audio(clickSound);
  const revealAudio = new Audio(revealSound);

  useEffect(() => {
    const saved = localStorage.getItem("visited");
    if (saved) {
      setVisited(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("visited", JSON.stringify(visited));
  }, [visited]);

  // 🔥 Keyboard + Fullscreen + Sound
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

      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();

        if (!showOptions) {
          revealAudio.currentTime = 0;
          revealAudio.play();
          setShowOptions(true);
        } else if (!showAnswer) {
          revealAudio.currentTime = 0;
          revealAudio.play();
          setShowAnswer(true);
        }
      }

      if (e.key === "Escape") {
        setSelected(null);
        setShowOptions(false);
        setShowAnswer(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selected, showOptions, showAnswer]);

  const colors = [
    "from-yellow-400 to-yellow-600",
    "from-green-400 to-green-600",
    "from-pink-400 to-pink-600",
    "from-blue-400 to-blue-600",
    "from-purple-400 to-purple-600",
  ];

  // ================= QUESTION VIEW =================
  if (selected) {
    const { categoryIndex, questionIndex } = selected;
    const question =
      data.categories[categoryIndex].questions[questionIndex];

    return (
      <div className="min-h-screen flex items-center justify-center text-white p-6 bg-[radial-gradient(circle_at_top,_#0f172a,_#020617_70%)] animate-fadeIn">
        <div className="relative bg-[#0b1220] p-10 rounded-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.9)] max-w-3xl w-full text-center">

          <h2 className="text-xs tracking-widest uppercase text-gray-400 mb-2">
            {data.categories[categoryIndex].name}
          </h2>

          <h1 className="text-4xl font-bold mb-6 text-transparent bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text">
            {question.points}
          </h1>

          <p className="text-xl mb-8 leading-relaxed">
            {question.question}
          </p>

          {!showOptions && (
            <button
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 shadow-[0_0_15px_rgba(59,130,246,0.6)] hover:scale-105 active:scale-95 transition"
              onClick={() => {
                revealAudio.currentTime = 0;
                revealAudio.play();
                setShowOptions(true);
              }}
            >
              Show Options
            </button>
          )}

          {showOptions && (
            <div className="space-y-3 mt-6">
              {question.options.map((opt, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-[#020617] border border-white/10 shadow-[0_0_10px_rgba(255,255,255,0.1)] animate-fadeIn"
                >
                  {opt}
                </div>
              ))}
            </div>
          )}

          {showOptions && !showAnswer && (
            <button
              className="mt-6 px-6 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-700 shadow-[0_0_15px_rgba(34,197,94,0.6)] hover:scale-105 active:scale-95 transition"
              onClick={() => {
                revealAudio.currentTime = 0;
                revealAudio.play();
                setShowAnswer(true);
              }}
            >
              Show Answer
            </button>
          )}

          {showAnswer && (
            <h3 className="mt-6 text-2xl font-bold text-green-400 drop-shadow-[0_0_10px_rgba(34,197,94,0.8)] animate-fadeIn">
              {question.answer}
            </h3>
          )}

          <div className="mt-10">
            <button
              className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 active:scale-95 transition"
              onClick={() => {
                setSelected(null);
                setShowOptions(false);
                setShowAnswer(false);
              }}
            >
              Back to Board
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ================= BOARD VIEW =================
  return (
    <div className="min-h-screen text-white p-6 bg-[radial-gradient(circle_at_top,_#0f172a,_#020617_70%)] animate-fadeIn">

      <h1 className="text-6xl font-extrabold text-center mb-12 tracking-widest bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 text-transparent bg-clip-text drop-shadow-[0_0_25px_rgba(139,92,246,0.8)]">
        JEOPARDY
      </h1>

      <div className="grid grid-cols-5 gap-6 max-w-7xl mx-auto">
        {data.categories.map((category, i) => (
          <div
            key={i}
            className="bg-[#0b1220] rounded-2xl p-4 border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-sm"
          >
            <h2 className="text-center text-xs tracking-wider uppercase mb-4 text-gray-400">
              {category.name}
            </h2>

            {category.questions.map((q, j) => {
              const key = `${i}-${j}`;
              const isVisited = visited[key];

              return (
                <div
                  key={j}
                  onClick={() => {
                    clickAudio.currentTime = 0;
                    clickAudio.play();

                    setSelected({
                      categoryIndex: i,
                      questionIndex: j,
                    });

                    setVisited((prev) => ({
                      ...prev,
                      [key]: true,
                    }));
                  }}
                  className={`
                    mb-3 py-4 text-center rounded-xl cursor-pointer
                    font-bold text-lg text-white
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