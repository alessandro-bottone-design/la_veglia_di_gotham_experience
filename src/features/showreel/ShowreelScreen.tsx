import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Button, LoadingScreen } from "../../components/ui/DesignSystem";
import StatueReveal from "./StatueReveal";
import {
  frameSource,
  mountScrollSequence,
  SHOWREEL_POSTER,
} from "./scrollSequence";

const QUALITIES = [
  [
    "404:3118",
    "right",
    "Presenza leggendaria",
    "Non un arredamento, una presenza",
    [0.03, 0.07, 0.24, 0.29],
  ],
  [
    "404:3133",
    "left",
    "Materiali d’élite",
    "Finitura da pezzo da museo, non da scaffale.",
    [0.34, 0.38, 0.54, 0.59],
  ],
  [
    "404:3140",
    "right",
    "Scultura di precisione",
    "Ogni ombra di Gotham scolpita con precisione.",
    [0.65, 0.69, 0.84, 0.89],
  ],
] as const;

const FINAL_FADE = [0.93, 0.97] as const;
const FRAME_START_TIMEOUT = 8000;

function ScrollOverlay({
  progress,
  stops,
  className,
  node,
  staticView = false,
  children,
}: {
  progress: MotionValue<number>;
  stops: readonly [number, number] | readonly [number, number, number, number];
  className: string;
  node: string;
  staticView?: boolean;
  children: ReactNode;
}) {
  const opacity = useTransform(
    progress,
    [...stops],
    stops.length === 4 ? [0, 1, 1, 0] : [0, 1],
  );
  const visibility = useTransform(opacity, (value) =>
    value > 0 ? "visible" : "hidden",
  );
  return (
    <motion.div
      className={`ds-showreel-overlay ${className}`}
      data-figma-node={node}
      style={staticView ? undefined : { opacity, visibility }}
    >
      {children}
    </motion.div>
  );
}

export default function ShowreelScreen({
  isRevealing,
  onRevealReady,
  onOrder,
}: {
  isRevealing: boolean;
  onRevealReady: () => void;
  onOrder?: () => void;
}) {
  const reduced = !!useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useMotionValue(0);
  const hintOpacity = useTransform(progress, [0, 0.02], [1, 0]);
  const hintVisibility = useTransform(hintOpacity, (value) =>
    value > 0 ? "visible" : "hidden",
  );
  const [finalReady, setFinalReady] = useState(false);
  const [readyMedia, setReadyMedia] = useState<"sequence" | "poster" | null>(
    null,
  );
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [enteredFromVictory] = useState(isRevealing);
  const [revealEnded, setRevealEnded] = useState(false);
  const loaded = readyMedia === (reduced ? "poster" : "sequence");
  const scrollEnabled = !reduced && !isRevealing;

  useEffect(() => {
    if (loaded || failed || (isRevealing && !revealEnded)) return;
    const timeout = setTimeout(() => setFailed(true), FRAME_START_TIMEOUT);
    return () => clearTimeout(timeout);
  }, [loaded, failed, isRevealing, revealEnded, retry]);

  useEffect(() => {
    if (isRevealing && revealEnded && loaded) onRevealReady();
  }, [isRevealing, revealEnded, loaded, onRevealReady]);

  useEffect(() => {
    if (reduced || !canvas.current || !container.current || !stage.current)
      return;

    setFailed(false);
    return mountScrollSequence({
      canvas: canvas.current,
      track: container.current,
      stage: stage.current,
      retry,
      requireFirstFrame: enteredFromVictory,
      onProgress: (value) => {
        progress.set(value);
        setFinalReady(value >= FINAL_FADE[1]);
      },
      onReady: () => {
        setReadyMedia("sequence");
        setFailed(false);
      },
      onUnavailable: () => setFailed(true),
    });
  }, [enteredFromVictory, progress, reduced, retry]);

  function retryFrames() {
    setReadyMedia(null);
    setFailed(false);
    setRetry((previous) => previous + 1);
  }

  return (
    <div
      ref={container}
      className={
        isRevealing
          ? "ds-reveal-track"
          : reduced
            ? "ds-statue-static"
            : "statue-scroll"
      }
    >
      <section
        ref={stage}
        className="statue-stage"
        aria-label="Presentazione della statua di Batman"
      >
        <div
          className="ds-showreel-media"
          aria-hidden={isRevealing || undefined}
        >
          {reduced ? (
            <img
              className="ds-statue-poster"
              src={frameSource(SHOWREEL_POSTER, retry)}
              alt="Batman accovacciato sul gargoyle"
              onLoad={() => {
                setReadyMedia("poster");
                setFailed(false);
              }}
              onError={() => setFailed(true)}
            />
          ) : (
            <canvas
              ref={canvas}
              aria-label="Dettagli della statua di Batman"
              role="img"
            />
          )}
        </div>
        {isRevealing && <StatueReveal onEnd={() => setRevealEnded(true)} />}
        {scrollEnabled && loaded && (
          <motion.p
            className="ds-showreel-hint"
            style={{ opacity: hintOpacity, visibility: hintVisibility }}
          >
            Scorri per vedere la statua ↓
          </motion.p>
        )}
        {scrollEnabled &&
          QUALITIES.map(([node, align, title, description, stops]) => (
            <ScrollOverlay
              key={node}
              progress={progress}
              stops={stops}
              className={`ds-showreel-step ds-showreel-${align}`}
              node={node}
            >
              <div className="ds-showreel-card-hover">
                <div
                  className="ds-panel ds-primary ds-showreel-card"
                  data-figma-node="241:3517"
                >
                  <h2 className="ds-heading-l" data-figma-node="241:3502">
                    {title}
                  </h2>
                  <p className="ds-body" data-figma-node="241:3503">
                    {description}
                  </p>
                </div>
              </div>
            </ScrollOverlay>
          ))}
        {!isRevealing && (
          <ScrollOverlay
            progress={progress}
            stops={FINAL_FADE}
            className="ds-showreel-final"
            node="404:3125"
            staticView={reduced}
          >
            <h1 className="ds-display ds-glow-text" data-figma-node="241:3501">
              L’eredità è tua
            </h1>
            <Button
              onClick={onOrder}
              disabled={!loaded || (!reduced && !finalReady)}
            >
              Preordina il cavaliere
            </Button>
            {reduced && (
              <ul className="sr-only">
                {QUALITIES.map(([id, , title, description]) => (
                  <li key={id}>
                    {title}. {description}
                  </li>
                ))}
              </ul>
            )}
          </ScrollOverlay>
        )}
        {!loaded &&
          (!isRevealing || revealEnded) &&
          (failed ? (
            <div
              className={isRevealing ? "ds-reveal-action" : "statue-loading"}
            >
              <p className={isRevealing ? "ds-body" : undefined} role="status">
                Il browser non riesce a caricare le immagini della statua.
              </p>
              {isRevealing ? (
                <Button onClick={retryFrames}>Riprova</Button>
              ) : (
                <button type="button" onClick={retryFrames}>
                  Riprova
                </button>
              )}
            </div>
          ) : (
            !isRevealing && (
              <LoadingScreen
                className="statue-loading"
                srLabel="Caricamento delle immagini della statua…"
              />
            )
          ))}
      </section>
    </div>
  );
}
