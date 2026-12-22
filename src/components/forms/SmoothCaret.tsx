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
  textTransform?: string;
}

export interface CaretPosition {
  x: number;
  y: number;
  height: number;
}

/** Password mask used for measurement (Chrome renders • dots).
 * One dot per code point, not per UTF-16 unit: an emoji password
 * is masked with a single dot, so text.length over-measures. */
export function maskPasswordText(text: string): string {
  return '•'.repeat([...text].length);
}

/** Apply the field's CSS text-transform before measuring, so an
 * uppercase field does not measure lowercase glyph widths. */
export function applyTextTransform(text: string, transform: string): string {
  if (transform === 'uppercase') return text.toUpperCase();
  if (transform === 'lowercase') return text.toLowerCase();
  if (transform === 'capitalize') {
    return text.replace(/(^|\s)(\S)/g, (_m, pre: string, ch: string) =>
      pre + ch.toUpperCase(),
    );
  }
  return text;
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
    // Scrolled content shifts by -scrollLeft in both directions:
    // LTR scrollLeft is positive (content moves left); RTL uses
    // the negative model in modern browsers (content moves right
    // as leftward overflow is revealed). Adding scrollLeft here
    // pushed the caret off-field in scrolled RTL inputs.
    x =
      metrics.width -
      metrics.borderRight -
      metrics.paddingRight -
      textWidth -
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
      // Trailing spaces hang at a wrap point and do not count
      // toward the line's aligned width in the browser.
      const lineText = paragraph
        .slice(lineStart, starts[lineIndex + 1] ?? paragraph.length)
        .replace(/ +$/, '');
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
  // matchMedia is absent in some embedded/jsdom environments;
  // throwing here would kill the rAF loop and strand the caret.
  if (typeof window.matchMedia !== 'function') return true;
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
    try {
      ctx.fontKerning = style.fontKerning as CanvasFontKerning;
    } catch {
      // Older canvas implementations: kerning stays at default.
    }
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
    textTransform: style.textTransform,
  };
}

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * Wraps a single <input>/<textarea> (or the Input primitive) and
 * overlays the gliding caret in Smooth mode.
 */
export function SmoothCaret({ children }: { children: ReactNode }) {
  const fieldRef = useRef<FieldElement | null>(null);
  const originalRef = useRef<unknown>(null);
  const previousOriginalRef = useRef<unknown>(null);
  const [caret, setCaret] = useState<CaretPosition | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [instant, setInstant] = useState(true);
  const lastPos = useRef<string>('');
  const idleTimer = useRef<number | null>(null);
  const rafId = useRef<number | null>(null);
  const composing = useRef(false);
  // Cheap identity of everything that can move the caret. When it
  // is unchanged we skip getComputedStyle + canvas measurement
  // (textarea wrap measurement is O(n^2) in the text length, so
  // re-measuring every frame while idle was the main jank source).
  const lastMeasureKey = useRef<unknown[] | null>(null);
  const lastViewportKey = useRef<string>('');

  const hide = useCallback(() => {
    // Resetting lastPos is essential: without it, refocusing at
    // the exact same caret position (or collapsing a selection
    // back to it) matched the stale key, setCaret never ran, and
    // the field was left with the native caret hidden and no
    // overlay caret at all.
    lastPos.current = '';
    lastMeasureKey.current = null;
    lastViewportKey.current = '';
    if (idleTimer.current !== null) {
      window.clearTimeout(idleTimer.current);
      idleTimer.current = null;
    }
    setBlinking(false);
    setCaret((prev) => (prev === null ? prev : null));
    fieldRef.current?.classList.remove('fi-smooth-caret-on');
  }, []);

  const update = useCallback(() => {
    const el = fieldRef.current;
    if (
      !el ||
      document.activeElement !== el ||
      composing.current ||
      !isSmoothCaretEnabled()
    ) {
      hide();
      return;
    }
    const selectionStart = el.selectionStart;
    const selectionEnd = el.selectionEnd;
    if (
      selectionStart === null ||
      selectionEnd === null ||
      selectionStart !== selectionEnd
    ) {
      // No caret API (type=number) or a range is selected: the
      // native selection/caret is the correct indicator.
      hide();
      return;
    }
    const type = el instanceof HTMLInputElement ? el.type : 'textarea';
    const measureKey: unknown[] = [
      el.value,
      selectionStart,
      el.scrollLeft,
      el.scrollTop,
      el.clientWidth,
      el.clientHeight,
      el.className,
      type,
      document.documentElement.dir,
      document.fonts?.status ?? '',
    ];
    const previousKey = lastMeasureKey.current;
    if (
      previousKey !== null &&
      lastPos.current !== '' &&
      measureKey.every((value, index) => value === previousKey[index])
    ) {
      return;
    }
    const measure = canvasMeasure(el);
    if (!measure) {
      // Measurement failed: keep the native caret.
      hide();
      return;
    }
    const metrics = readMetrics(el);
    const isPassword = type === 'password';
    const raw = el.value ?? '';
    const text = isPassword
      ? maskPasswordText(raw)
      : applyTextTransform(raw, metrics.textTransform ?? 'none');
    const pos =
      el instanceof HTMLTextAreaElement
        ? textareaCaretPosition(text, selectionStart, measure, metrics)
        : inputCaretPosition(
            measure(text.slice(0, selectionStart)),
            measure(text),
            metrics,
          );
    // Caret scrolled out of the field (wheel-scroll a focused
    // textarea, resize): the overlay is not clipped by the field,
    // so it would float over neighbouring UI. Hide it and give
    // the native caret back (the field clips that one itself).
    const outsideX =
      metrics.width > 0 && (pos.x < -1 || pos.x > metrics.width);
    const outsideY =
      metrics.height > 0 && (pos.y + pos.height < 0 || pos.y > metrics.height);
    if (outsideX || outsideY) {
      hide();
      return;
    }
    lastMeasureKey.current = measureKey;
    el.classList.add('fi-smooth-caret-on');
    const key = `${pos.x.toFixed(1)}|${pos.y.toFixed(1)}|${pos.height}`;
    if (key !== lastPos.current) {
      // Glide only for caret movement. First appearance, scroll
      // and resize must land instantly or the caret visibly lags
      // behind the text it belongs to.
      const viewportKey = `${el.scrollLeft}|${el.scrollTop}|${el.clientWidth}|${el.clientHeight}`;
      const first = lastPos.current === '';
      setInstant(first || viewportKey !== lastViewportKey.current);
      lastViewportKey.current = viewportKey;
      lastPos.current = key;
      setCaret(pos);
      // Word: caret stays solid while moving, blinks when idle.
      setBlinking(false);
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setBlinking(true), 530);
    }
  }, [hide]);

  // rAF loop only while the field is focused: a page can mount
  // dozens of fields, and each used to run a permanent 60fps
  // loop even in Classic mode. While focused it catches typing,
  // clicks, selection, scroll, resize and programmatic changes.
  const stopLoop = useCallback(() => {
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
  }, []);
  const startLoop = useCallback(() => {
    if (rafId.current !== null) return;
    const loop = () => {
      update();
      rafId.current = requestAnimationFrame(loop);
    };
    rafId.current = requestAnimationFrame(loop);
  }, [update]);

  useEffect(() => {
    // autoFocus can land before this effect runs.
    if (fieldRef.current && document.activeElement === fieldRef.current) {
      startLoop();
    }
    return () => {
      stopLoop();
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      fieldRef.current?.classList.remove('fi-smooth-caret-on');
    };
  }, [startLoop, stopLoop]);

  // Stable merged ref: an inline ref callback changes identity
  // every render, so React called it with null then the node on
  // each render, churning the wrapped field's own ref.
  const mergedRef = useCallback((node: FieldElement | null) => {
    fieldRef.current = node;
    const original = originalRef.current;
    if (typeof original === 'function') {
      (original as (n: FieldElement | null) => void)(node);
    } else if (original && typeof original === 'object') {
      (original as { current: FieldElement | null }).current = node;
    }
  }, []);

  // If the wrapped field's own ref identity changes, hand the
  // node over from the old ref to the new one.
  useEffect(() => {
    const previous = previousOriginalRef.current;
    const current = originalRef.current;
    if (previous !== current) {
      if (typeof previous === 'function') {
        (previous as (n: FieldElement | null) => void)(null);
      } else if (previous && typeof previous === 'object') {
        (previous as { current: FieldElement | null }).current = null;
      }
      if (typeof current === 'function') {
        (current as (n: FieldElement | null) => void)(fieldRef.current);
      } else if (current && typeof current === 'object') {
        (current as { current: FieldElement | null }).current =
          fieldRef.current;
      }
      previousOriginalRef.current = current;
    }
  });

  if (!isValidElement(children)) return <>{children}</>;
  const child = children as ReactElement<Record<string, unknown>>;
  // React 19: ref is a regular prop. Reading element.ref logs a
  // deprecation warning and is removed in a future release.
  originalRef.current = child.props.ref ?? null;
  const merged = cloneElement(child, {
    ref: mergedRef,
  } as Record<string, unknown>);

  return (
    <span
      className="fi-smooth-caret-ctn"
      onFocus={startLoop}
      onBlur={() => {
        stopLoop();
        hide();
      }}
      onCompositionStart={() => {
        composing.current = true;
        hide();
      }}
      onCompositionEnd={() => {
        composing.current = false;
        update();
      }}
    >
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
