import React, { useCallback, useState } from "react";
import { battleworldDomains } from "../../data/domains";
import type { BattleworldDomain } from "../../data/domains";

const ROUNDS = 8;
const REAL_RULER = /^(not|ungoverned|outside|collapsed)/i;

export interface FindState {
  order: number[];
  index: number;
  score: number;
  hint: boolean;
  result: { guessedId: number; correct: boolean } | null;
}

export function useFindChallenge() {
  const [state, setState] = useState<FindState | null>(null);

  const start = useCallback(() => {
    const ids = battleworldDomains
      .map((d) => d.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, ROUNDS);
    setState({ order: ids, index: 0, score: 0, hint: false, result: null });
  }, []);

  const guess = useCallback((id: number) => {
    setState((s) => {
      if (!s || s.result || s.index >= s.order.length) return s;
      const correct = id === s.order[s.index];
      return {
        ...s,
        score: s.score + (correct ? (s.hint ? 0.5 : 1) : 0),
        result: { guessedId: id, correct },
      };
    });
  }, []);

  const next = useCallback(() => {
    setState((s) => (s ? { ...s, index: s.index + 1, hint: false, result: null } : s));
  }, []);

  const toggleHint = useCallback(() => {
    setState((s) => (s && !s.result ? { ...s, hint: true } : s));
  }, []);

  const stop = useCallback(() => setState(null), []);

  // Names on the globe stay hidden while a round is waiting for a guess.
  const hideLabels = !!state && !state.hint && !state.result && state.index < state.order.length;

  return { state, start, guess, next, toggleHint, stop, hideLabels };
}

function clueFor(d: BattleworldDomain, round: number): { label: string; text: string } {
  const lower = d.name.toLowerCase();
  const safe = (t: string) => !!t && !t.toLowerCase().includes(lower);
  const options: { label: string; text: string }[] = [];

  if (safe(d.overview)) options.push({ label: "DESCRIPTION", text: d.overview });
  if (safe(d.origin)) options.push({ label: "BASED ON", text: d.origin });
  if (d.ruler && !REAL_RULER.test(d.ruler.trim()) && safe(d.ruler)) {
    options.push({ label: "RULED BY", text: d.ruler });
  }

  if (options.length === 0) return { label: "DOMAIN NUMBER", text: `Domain ${d.id}` };
  return options[round % options.length];
}

const nameOf = (id: number) => battleworldDomains.find((d) => d.id === id)?.name ?? `Domain ${id}`;
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

interface BarProps {
  state: FindState;
  onHint: () => void;
  onNext: () => void;
  onRestart: () => void;
  onStop: () => void;
}

export function FindChallengeBar({ state, onHint, onNext, onRestart, onStop }: BarProps) {
  const total = state.order.length;
  const finished = state.index >= total;

  if (finished) {
    return (
      <div className="find-bar">
        <div className="find-bar-main">
          <strong>CHALLENGE COMPLETE</strong>
          <p>
            You scored {fmt(state.score)} / {total}.
          </p>
        </div>
        <div className="find-bar-actions">
          <button className="activity-btn" onClick={onRestart}>
            PLAY AGAIN
          </button>
          <button className="activity-btn secondary" onClick={onStop}>
            CLOSE
          </button>
        </div>
      </div>
    );
  }

  const target = battleworldDomains.find((d) => d.id === state.order[state.index]);
  const clue = target ? clueFor(target, state.index) : null;

  return (
    <div className="find-bar">
      <div className="find-bar-main">
        <span className="find-bar-kicker">
          ROUND {state.index + 1} / {total} · SCORE {fmt(state.score)}
        </span>

        {!state.result && clue && (
          <p>
            <strong>{clue.label}:</strong> {clue.text}
          </p>
        )}

        {state.result && (
          <p>
            <strong>{state.result.correct ? "CORRECT!" : "NOT QUITE."}</strong>{" "}
            {state.result.correct
              ? `That is ${nameOf(state.order[state.index])}.`
              : `You picked ${nameOf(state.result.guessedId)}. The answer was ${nameOf(state.order[state.index])}, highlighted in gold.`}
          </p>
        )}
      </div>

      <div className="find-bar-actions">
        {!state.result && !state.hint && (
          <button className="activity-btn secondary" onClick={onHint}>
            SHOW NAMES (½ POINT)
          </button>
        )}
        {state.result && (
          <button className="activity-btn" onClick={onNext}>
            {state.index + 1 >= total ? "FINISH" : "NEXT ROUND"} →
          </button>
        )}
        <button className="activity-btn secondary" onClick={onStop}>
          QUIT
        </button>
      </div>
    </div>
  );
}