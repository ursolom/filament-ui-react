/**
 * SmoothCaret — Microsoft Word-style gliding caret (Smooth mode only).
 *
 * Classic mode: renders a plain block wrapper, native caret untouched.
 * Smooth mode + focused text input/textarea: native caret hidden
 * (caret-color: transparent via .fi-smooth-caret-on in motion.css)
 * and a custom caret element glides between positions with a spring
 * transition, blinking only when idle (Word behaviour: solid while
 * typing/moving). Position is measured with canvas using the field's
 * computed font; password fields measure mask dots; RTL, text-align,
 * horizontal/vertical scroll and textarea word-wrap are handled.
 * Any measurement failure falls back to the native caret.
 *
 * Lives in components/ (not layout/) to keep the import direction
 * clean: it reads html[data-motion] directly instead of importing
 * the layout motion module.
 */

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

export type MeasureText = (text: string) => number;

export interface CaretBoxMetrics {
  /** Field border-box width/height. */
  width: number;
  height: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  borderLeft: number;
  borderRight: number;
  borderTop: number;
  scrollLeft: number;
  scrollTop: number;
  lineHeight: number;
  fontSize: number;
  direction: 'ltr' | 'rtl';
  textAlign: string;
}

export interface CaretPosition {
  x: number;
  y: number;
  height: number;
}

/** Password mask used for measurement (Chrome renders • dots). */
export function maskPasswordText(text: string): string {
  return '•'.repeat(text.length);
}

function resolveAlign(metrics: CaretBoxMetrics): 'left' | 'right' | 'center' {
  const align = metrics.textAlign;
  if (align === 'center') return 'center';
  if (align === 'right' || align === 'end') {
    return align === 'end' && metrics.direction === 'ltr' ? 'right' : align === 'right' ? 'right' : 'left';
  }
  if (align === 'left') return 'left';
  // start / justify / normal
  return metrics.direction === 'rtl' ? 'right' : 'left';
}

/**
 * Single-line caret position. `textWidth` is the measured width of
 * the text before the caret. Pure — unit-tested.
 */
export function inputCaretPosition(
  textWidth: number,
  fullTextWidth: number,
  metrics: CaretBoxMetrics,
): CaretPosition {
  const contentWidth =
    metrics.width -
    metrics.borderLeft -
    metrics.borderRight -
    metrics.paddingLeft -
    metrics.paddingRight;
  const align = resolveAlign(metrics);
  let x: number;
  if (align === 'right') {
    x =
      metrics.width -
      metrics.borderRight -
      metrics.paddingRight -
      textWidth +
      metrics.scrollLeft;
  } else if (align === 'center') {
    x =
      metrics.borderLeft +
      metrics.paddingLeft +
      Math.max(0, (contentWidth - fullTextWidth) / 2) +
      textWidth -
      metrics.scrollLeft;
  } else {
    x =
      metrics.borderLeft + metrics.paddingLeft + textWidth - metrics.scrollLeft;
  }
  const height = Math.round(metrics.fontSize * 1.2);
  const y =
    metrics.borderTop +
    metrics.paddingTop +
    Math.max(0, (metrics.lineHeight - height) / 2);
  return { x, y, height };
}

/**
 * Greedy word-wrap of one paragraph into visual lines, breaking
 * over-long words by character. Returns line start offsets.
 * Pure — unit-tested with an injected measure function.
 */
export function wrapLineStarts(
  text: string,
  measure: MeasureText,
  maxWidth: number,
): number[] {
  if (maxWidth <= 0) return [0];
  const starts = [0];
  let lineStart = 0;
  let i = 0;
  while (i < text.length) {
    // Consume one word (plus trailing spaces stay on the line).
    let wordEnd = i;
    while (wordEnd < text.length && text[wordEnd] !== ' ') wordEnd++;
    const word = text.slice(i, wordEnd);
    const lineText = text.slice(lineStart, wordEnd);
    if (measure(lineText) <= maxWidth || i === lineStart) {
      if (measure(word) > maxWidth && i === lineStart) {
        // Single word longer than the line: break by character.
        let j = i + 1;
        while (
          j < wordEnd &&
          measure(text.slice(lineStart, j + 1)) <= maxWidth
        ) {
          j++;
        }
        if (j < wordEnd) {
          starts.push(j);
          lineStart = j;
          i = j;
          continue;
        }
      }
      i = wordEnd;
      while (i < text.length && text[i] === ' ') i++;
    } else {
      starts.push(i);
      lineStart = i;
    }
  }
  return starts;
}

/**
 * Textarea caret position for a character index, honouring explicit
 * newlines and soft wrap. Pure — unit-tested.
 */
export function textareaCaretPosition(
  text: string,
  index: number,
  measure: MeasureText,
  metrics: CaretBoxMetrics,
): CaretPosition {
  const contentWidth =
    metrics.width -
    metrics.borderLeft -
    metrics.borderRight -
    metrics.paddingLeft -
    metrics.paddingRight;
  const clamped = Math.max(0, Math.min(index, text.length));
  const paragraphs = text.split('\n');
  let offset = 0;
  let visualLine = 0;
  for (const paragraph of paragraphs) {
    const paraEnd = offset + paragraph.length;
    const starts = wrapLineStarts(paragraph, measure, contentWidth);
    if (clamped <= paraEnd) {
      const local = clamped - offset;
      let lineIndex = 0;
      for (let s = 0; s < starts.length; s++) {
        if (starts[s] <= local) lineIndex = s;
      }
      visualLine += lineIndex;
      const lineStart = starts[lineIndex];
      const before = paragraph.slice(lineStart, local);
      const lineText = paragraph.slice(
        lineStart,
        starts[lineIndex + 1] ?? paragraph.length,
      );
      const pos = inputCaretPosition(
        measure(before),
        measure(lineText),
        metrics,
      );
      const height = Math.round(metrics.fontSize * 1.2);
      return {
        x: pos.x,
        y:
          metrics.borderTop +
          metrics.paddingTop +
          visualLine * metrics.lineHeight +
          Math.max(0, (metrics.lineHeight - height) / 2) -
          metrics.scrollTop,
        height,
      };
    }
    visualLine += starts.length;
    offset = paraEnd + 1; // skip the newline
  }
  return { x: metrics.paddingLeft, y: metrics.paddingTop, height: metrics.fontSize };
}

function isSmoothCaretEnabled(): boolean {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.dataset.motion !== 'smooth') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let sharedCanvas: HTMLCanvasElement | null = null;

function canvasMeasure(el: HTMLElement): MeasureText | null {
  try {
    sharedCanvas ??= document.createElement('canvas');
    const ctx = sharedCanvas.getContext('2d');
    if (!ctx) return null;
    const style = getComputedStyle(el);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const letterSpacing = parseFloat(style.letterSpacing);
    return (text: string) =>
      ctx.measureText(text).width +
      (Number.isFinite(letterSpacing) ? letterSpacing * text.length : 0);
  } catch {
    return null;
  }
}

function readMetrics(el: HTMLInputElement | HTMLTextAreaElement): CaretBoxMetrics {
  const style = getComputedStyle(el);
  const px = (value: string) => parseFloat(value) || 0;
  const fontSize = px(style.fontSize) || 14;
  const lineHeightRaw = px(style.lineHeight);
  return {
    width: el.clientWidth + px(style.borderLeftWidth) + px(style.borderRightWidth),
    height: el.clientHeight + px(style.borderTopWidth) + px(style.borderBottomWidth),
    paddingLeft: px(style.paddingLeft),
    paddingRight: px(style.paddingRight),
    paddingTop: px(style.paddingTop),
    borderLeft: px(style.borderLeftWidth),
    borderRight: px(style.borderRightWidth),
    borderTop: px(style.borderTopWidth),
    scrollLeft: el.scrollLeft,
    scrollTop: el.scrollTop,
    lineHeight: lineHeightRaw > 0 ? lineHeightRaw : fontSize * 1.5,
    fontSize,
    direction: style.direction === 'rtl' ? 'rtl' : 'ltr',
    textAlign: style.textAlign,
  };
}

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * Wraps a single <input>/<textarea> (or the Input primitive) and
 * overlays the gliding caret in Smooth mode.
 */
export function SmoothCaret({ children }: { children: ReactNode }) {
  const fieldRef = useRef<FieldElement | null>(null);
  const [caret, setCaret] = useState<CaretPosition | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [instant, setInstant] = useState(true);
  const lastPos = useRef<string>('');
  const idleTimer = useRef<number | null>(null);

  const update = useCallback(() => {
    const el = fieldRef.current;
    if (!el || document.activeElement !== el || !isSmoothCaretEnabled()) {
      setCaret((prev) => (prev === null ? prev : null));
      el?.classList.remove('fi-smooth-caret-on');
      return;
    }
    const measure = canvasMeasure(el);
    const selectionStart = el.selectionStart;
    if (!measure || selectionStart === null) {
      // Measurement failed: keep the native caret.
      el.classList.remove('fi-smooth-caret-on');
      setCaret((prev) => (prev === null ? prev : null));
      return;
    }
    const isPassword =
      el instanceof HTMLInputElement && el.type === 'password';
    const raw = el.value ?? '';
    const text = isPassword ? maskPasswordText(raw) : raw;
    const metrics = readMetrics(el);
    const pos =
      el instanceof HTMLTextAreaElement
        ? textareaCaretPosition(text, selectionStart, measure, metrics)
        : inputCaretPosition(
            measure(text.slice(0, selectionStart)),
            measure(text),
            metrics,
          );
    el.classList.add('fi-smooth-caret-on');
    const key = `${pos.x.toFixed(1)}|${pos.y.toFixed(1)}|${pos.height}`;
    if (key !== lastPos.current) {
      const first = lastPos.current === '';
      lastPos.current = key;
      setInstant(first);
      setCaret(pos);
      // Word: caret stays solid while moving, blinks when idle.
      setBlinking(false);
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setBlinking(true), 530);
    }
  }, []);

  // rAF loop while mounted: catches typing, clicks, selection,
  // scroll and programmatic value changes without extra wiring.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      update();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      fieldRef.current?.classList.remove('fi-smooth-caret-on');
    };
  }, [update]);

  if (!isValidElement(children)) return <>{children}</>;
  const child = children as ReactElement<Record<string, unknown>>;
  const originalRef = (child as { ref?: unknown }).ref;
  const merged = cloneElement(child, {
    ref: (node: FieldElement | null) => {
      fieldRef.current = node;
      if (typeof originalRef === 'function') {
        (originalRef as (n: FieldElement | null) => void)(node);
      } else if (originalRef && typeof originalRef === 'object') {
        (originalRef as { current: FieldElement | null }).current = node;
      }
    },
  } as Record<string, unknown>);

  return (
    <span className="fi-smooth-caret-ctn">
      {merged}
      {caret && (
        <span
          aria-hidden="true"
          data-testid="smooth-caret"
          className={`fi-smooth-caret${blinking ? ' fi-smooth-caret-blink' : ''}${instant ? ' fi-smooth-caret-instant' : ''}`}
          style={{
            transform: `translate(${caret.x}px, ${caret.y}px)`,
            height: `${caret.height}px`,
          }}
        />
      )}
    </span>
  );
}
