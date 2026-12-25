import { useRef, useState } from 'react';
import type { ExplainResult, ExplainSpec } from '../../types';
import { RichText } from '../../components/RichText';
import { Button } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { evaluateExplanation, wordCount } from '../../utils/text';
import { useGame } from '../../hooks/useGame';

/**
 * Open-ended explanation. Transparent rubric (not AI): checks whether
 * the key concepts are mentioned and the answer is long enough. Has retries and a model answer.
 */
export function ExplainView({ spec, onComplete }: { spec: ExplainSpec; onComplete: (r: ExplainResult) => void }) {
  const game = useGame();
  const [text, setText] = useState('');
  const [result, setResult] = useState<ExplainResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [best, setBest] = useState<ExplainResult | null>(null);
  const [showSample, setShowSample] = useState(false);
  const recorded = useRef(false);
  const finished = useRef(false);

  const words = wordCount(text);
  const check = () => {
    if (!text.trim()) return;
    const r = evaluateExplanation(spec, text);
    setResult(r);
    setAttempts((a) => a + 1);
    const b = !best || r.score > best.score || (r.passed && !best.passed) ? r : best;
    setBest(b);
    if (r.passed && !recorded.current) {
      recorded.current = true;
      game.recordExplain(r);
    }
  };
  const proceed = () => {
    if (finished.current || !best) return;
    finished.current = true;
    // If it did not pass and the sample was viewed, the score is reduced slightly.
    const final = best.passed ? best : { ...best, score: Math.min(best.score, 0.4) };
    onComplete(final);
  };

  const canContinue = !!best && (best.passed || attempts >= 2);
  const conceptHints = spec.rubric.filter((r) => result?.missing.includes(r.concept));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
        <Icon name="MessageSquareText" className="h-4 w-4" /> Explain — in your own words
      </div>
      <RichText text={spec.prompt} className="text-base text-slate-100" />
      <p className="text-xs text-slate-400">
        The checker is not AI — it looks for key concepts ({spec.rubric.length}) and needs at least {spec.minWords} words. So explain fully, not just in one word.
      </p>
      <div>
        <label htmlFor="explain-box" className="sr-only">Your explanation</label>
        <textarea
          id="explain-box"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          disabled={finished.current}
          placeholder="Example: First I did... because... The result was..."
          className="w-full rounded-xl border border-slate-600 bg-slate-950/80 p-3 text-sm leading-relaxed text-slate-100 focus-ring"
        />
        <div className={`mt-1 text-right text-xs ${words >= spec.minWords ? 'text-emerald-400' : 'text-slate-500'}`}>{words}/{spec.minWords} words</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button icon="Check" onClick={check} disabled={!text.trim() || finished.current}>
          {attempts ? 'Check again' : 'Check explanation'}
        </Button>
        {canContinue && (
          <Button variant="success" iconRight="ArrowRight" onClick={proceed} disabled={finished.current}>
            Continue
          </Button>
        )}
      </div>

      {result && (
        <div className={`anim-up space-y-3 rounded-xl border p-4 text-sm ${result.passed ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-500/40 bg-amber-500/10'}`} role="status" aria-live="polite">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Icon name={result.passed ? 'CheckCircle2' : 'AlertTriangle'} className="h-5 w-5" />
            {result.passed ? 'Your explanation is clear! 👏' : 'Almost there — it still needs a bit more detail.'}
            <span className="ml-auto rounded bg-slate-900/60 px-2 py-0.5 text-xs">{Math.round(result.score * 100)}%</span>
          </div>
          {result.covered.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-emerald-300">You mentioned:</div>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {result.covered.map((c) => <li key={c} className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-100">✓ {c}</li>)}
              </ul>
            </div>
          )}
          {conceptHints.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-amber-300">You could also add (a guide, not the answer):</div>
              <ul className="mt-1 space-y-1">
                {conceptHints.map((r) => <li key={r.concept} className="text-xs text-amber-100">• <b>{r.concept}:</b> {r.hint}</li>)}
              </ul>
            </div>
          )}
          {words < spec.minWords && <p className="text-xs text-amber-200">Still a bit short. Add the "why" and "how" — as if you were explaining it to a fellow technician.</p>}
          {!result.passed && attempts < 2 && <p className="text-xs text-slate-300">Revise and check again. After 2 attempts you can continue and see the model answer.</p>}
        </div>
      )}

      {(result?.passed || attempts >= 2) && (
        <div>
          <Button size="sm" variant="ghost" icon="Eye" onClick={() => setShowSample((s) => !s)} aria-expanded={showSample}>
            {showSample ? 'Hide' : 'Show'} model answer
          </Button>
          {showSample && (
            <div className="anim-up mt-2 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-sm text-slate-200">
              <RichText text={spec.sample} />
              <p className="mt-2 text-xs text-slate-400">Compare: the wording does not have to match — what matters is the same key ideas.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
