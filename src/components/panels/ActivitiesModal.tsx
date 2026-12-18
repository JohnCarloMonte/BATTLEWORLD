import React, { useEffect, useState } from "react";
import { battleworldDomains } from "../../data/domains";
import type { BattleworldDomain } from "../../data/domains";

interface ActivitiesModalProps {
  open: boolean;
  onClose: () => void;
  onStartFind: () => void;
}

interface Question {
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

type Kind = "ruler" | "origin" | "overview" | "number";

const QUESTION_COUNT = 10;
const BEST_KEY = "battleworld-quiz-best";
const REAL_RULER = /^(not|ungoverned|outside|collapsed)/i;

const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function buildQuestion(kind: Kind, d: BattleworldDomain): Question | null {
  const others = battleworldDomains.filter((o) => o.id !== d.id);
  const explain = `${d.name} · Domain ${d.id}. ${d.overview}`;

  let prompt = "";
  let answer = "";
  let pool: string[] = [];

  if (kind === "ruler") {
    if (!d.ruler || REAL_RULER.test(d.ruler.trim())) return null;
    prompt = `Who rules ${d.name}?`;
    answer = d.ruler;
    pool = others.map((o) => o.ruler).filter((r) => r && !REAL_RULER.test(r.trim()));
  } else if (kind === "origin") {
    if (!d.origin) return null;
    prompt = `Which storyline is ${d.name} based on?`;
    answer = d.origin;
    pool = others.map((o) => o.origin);
  } else if (kind === "overview") {
    if (!d.overview || d.overview.toLowerCase().includes(d.name.toLowerCase())) return null;
    prompt = `Which domain matches this description? "${d.overview}"`;
    answer = d.name;
    pool = others.map((o) => o.name);
  } else {
    prompt = `Which number is ${d.name} on the Battleworld map?`;
    answer = String(d.id);
    pool = others.map((o) => String(o.id));
  }

  const wrong = shuffle(Array.from(new Set(pool)).filter((v) => v && v !== answer)).slice(0, 3);
  if (wrong.length < 3) return null;

  return { prompt, answer, explain, options: shuffle([answer, ...wrong]) };
}

function buildQuiz(): Question[] {
  const kinds: Kind[] = ["ruler", "origin", "overview", "number"];
  const out: Question[] = [];

  for (const domain of shuffle(battleworldDomains)) {
    if (out.length >= QUESTION_COUNT) break;
    for (const kind of shuffle(kinds)) {
      const q = buildQuestion(kind, domain);
      if (q) {
        out.push(q);
        break;
      }
    }
  }
  return out;
}

function rankFor(ratio: number) {
  if (ratio >= 0.9) return "SHERIFF OF BATTLEWORLD";
  if (ratio >= 0.7) return "BARON OF THE REALM";
  if (ratio >= 0.4) return "LOYAL CITIZEN";
  return "LOST IN AN INCURSION";
}

export default function ActivitiesModal({ open, onClose, onStartFind }: ActivitiesModalProps) {
  const [screen, setScreen] = useState<"hub" | "quiz" | "result">("hub");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setScreen("hub");
    try {
      const saved = localStorage.getItem(BEST_KEY);
      setBest(saved === null ? null : Number(saved));
    } catch {
      setBest(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function startQuiz() {
    setQuestions(buildQuiz());
    setIndex(0);
    setScore(0);
    setPicked(null);
    setScreen("quiz");
  }

  function choose(option: string) {
    if (picked !== null) return;
    setPicked(option);
    if (option === questions[index].answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= questions.length) {
      if (best === null || score > best) {
        setBest(score);
        try {
          localStorage.setItem(BEST_KEY, String(score));
        } catch {
          /* storage unavailable, ignore */
        }
      }
      setScreen("result");
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  }

  const question = questions[index];

  return (
    <div
      className="domain-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="domain-modal" role="dialog" aria-modal="true" aria-labelledby="activities-title">
        <header className="domain-modal-header">
          <div>
            <span className="domain-modal-kicker">BATTLEWORLD / ACTIVITIES</span>
            <h2 id="activities-title">
              {screen === "hub" ? "TEST YOUR KNOWLEDGE" : screen === "quiz" ? "DOMAIN QUIZ" : "QUIZ COMPLETE"}
            </h2>
            {screen === "quiz" && question && (
              <p>
                QUESTION {index + 1} / {questions.length} · SCORE {score}
              </p>
            )}
          </div>
          <button className="domain-close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className="activity-body">
          {screen === "hub" && (
            <div className="activity-hub">
              <button className="activity-card" onClick={startQuiz}>
                <span className="activity-card-title">DOMAIN QUIZ</span>
                <span className="activity-card-text">
                  10 questions on rulers, storylines, descriptions and map numbers.
                </span>
                <span className="activity-card-meta">
                  {best !== null ? `BEST SCORE: ${best} / ${QUESTION_COUNT}` : "NO SCORE YET"}
                </span>
              </button>

              <button className="activity-card" onClick={onStartFind}>
                <span className="activity-card-title">FIND THE DOMAIN</span>
                <span className="activity-card-text">
                  Read a clue, then click the right territory on the globe. 8 rounds.
                </span>
                <span className="activity-card-meta">PLAYED ON THE GLOBE</span>
              </button>
            </div>
          )}

          {screen === "quiz" && question && (
            <div className="quiz">
              <div className="quiz-progress">
                <div style={{ width: `${((index + (picked !== null ? 1 : 0)) / questions.length) * 100}%` }} />
              </div>

              <p className="quiz-prompt">{question.prompt}</p>

              <div className="quiz-options">
                {question.options.map((option) => {
                  let state = "";
                  if (picked !== null) {
                    if (option === question.answer) state = "correct";
                    else if (option === picked) state = "wrong";
                    else state = "dim";
                  }
                  return (
                    <button
                      key={option}
                      className={`quiz-option ${state}`}
                      onClick={() => choose(option)}
                      disabled={picked !== null}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="quiz-explain">
                  <strong>{picked === question.answer ? "CORRECT!" : "NOT QUITE."}</strong>
                  <p>{question.explain}</p>
                  <button className="activity-btn" onClick={next}>
                    {index + 1 >= questions.length ? "SEE RESULTS" : "NEXT QUESTION"} →
                  </button>
                </div>
              )}
            </div>
          )}

          {screen === "result" && (
            <div className="quiz-result">
              <div className="quiz-result-score">
                {score}
                <small> / {questions.length}</small>
              </div>
              <div className="quiz-result-rank">{rankFor(score / Math.max(1, questions.length))}</div>
              {best !== null && <p>BEST SCORE: {best}</p>}
              <div className="quiz-result-actions">
                <button className="activity-btn" onClick={startQuiz}>
                  PLAY AGAIN
                </button>
                <button className="activity-btn secondary" onClick={() => setScreen("hub")}>
                  BACK TO ACTIVITIES
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="domain-modal-footer">MARVEL SECRET WARS / 2015 · UNOFFICIAL FAN ENCYCLOPEDIA</footer>
      </section>
    </div>
  );
}