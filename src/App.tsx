import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import PauseOverlay from "./components/ui/PauseOverlay";
import BatcaveBackdrop from "./components/layout/BatcaveBackdrop";
import Navbar, { type NavPhase } from "./components/layout/Navbar";
import StorytellingScreen from "./features/intro/StorytellingScreen";
import StartScreen from "./features/intro/StartScreen";
import TutorialScreen from "./features/intro/TutorialScreen";
import MissionResultScreen from "./features/mission/MissionResultScreen";
import {
  Cursor,
  LoadingScreen,
  MobileNotice,
} from "./components/ui/DesignSystem";
import { useDesktop } from "./hooks/useDesktop";
import {
  MISSION_SECONDS,
  useMissionTimer,
} from "./features/mission/useMissionTimer";
import {
  experienceReducer,
  initialExperience,
  phaseFromHash,
} from "./lib/experience";
import { BatcavernAudio } from "./lib/audioManager";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import ShowreelScreen from "./features/showreel/ShowreelScreen";
import CheckoutScreen from "./features/checkout/CheckoutScreen";
import ThankYouScreen from "./features/checkout/ThankYouScreen";
const GamificationScreen = lazy(
  () => import("./features/mission/GamificationScreen"),
);
const SkipTransitionScreen = lazy(
  () => import("./features/mission/SkipTransitionScreen"),
);
const JokerAudio = lazy(() => import("./features/mission/JokerAudioManager"));
export default function App() {
  const desktop = useDesktop();
  return desktop ? (
    <MotionConfig reducedMotion="user">
      <Experience />
    </MotionConfig>
  ) : (
    <MobileNotice />
  );
}
function Experience() {
  const [state, dispatch] = useReducer(
    experienceReducer,
    initialExperience,
    (s) =>
      experienceReducer(s, {
        type: "navigate",
        phase: phaseFromHash(location.hash),
      }),
  );
  const { phase, status, run } = state;
  const failed = status === "failed";
  const isRevealing = phase === "statue-intro";
  const viewPhase = failed ? "loss" : isRevealing ? "showreel" : phase;
  const previousView = useRef(viewPhase);
  const [paused, setPaused] = useState(false),
    [muted, setMuted] = useState(false);
  const [readyRoom, setReadyRoom] = useState<string | null>(null);
  const progressTrack = useRef<HTMLSpanElement>(null);
  const reduced = !!useReducedMotion(),
    heading = useRef<HTMLDivElement>(null);
  const transition = phase === "transition1" || phase === "transition2";
  const scene =
    phase === "armeria" || phase === "transition2"
      ? "armeria"
      : phase === "batmobile"
        ? "batmobile"
        : "batcomputer";
  const playing =
    status === "active" &&
    ["batcomputer", "armeria", "batmobile"].includes(phase);
  const roomKey = run + ":" + scene;
  const setRoomReady = useCallback(
    (ready: boolean) => {
      setReadyRoom((previous) => {
        if (ready) return roomKey;
        return previous === roomKey ? null : previous;
      });
    },
    [roomKey],
  );
  const time = useMissionTimer(
    run,
    playing && readyRoom === roomKey && !paused,
    useCallback(() => dispatch({ type: "fail" }), []),
  );
  useEffect(() => {
    if (previousView.current === viewPhase) return;
    previousView.current = viewPhase;
    setPaused(false);
    window.scrollTo(0, 0);
    const main = heading.current;
    if (main && !main.contains(document.activeElement)) main.focus();
  }, [viewPhase]);
  useEffect(() => {
    BatcavernAudio.setPaused(paused);
  }, [paused]);
  useEffect(() => () => BatcavernAudio.stop(), []);
  const navigate = useCallback(
    (target: "start" | "showreel" | "statue-intro" | "checkout") => {
      const hash =
        target === "start" ? "" : target === "checkout" ? "#checkout" : "#statua";
      if (location.hash !== hash)
        history.pushState(null, "", location.pathname + location.search + hash);
      if (target === "statue-intro") dispatch({ type: "start-statue-intro" });
      else dispatch({ type: "navigate", phase: target });
    },
    [],
  );
  const finishReveal = useCallback(() => dispatch({ type: "finish-statue-intro" }), []);
  useEffect(() => {
    const change = () => {
      const target = phaseFromHash(location.hash);
      if (target === "thankyou" && !state.order) {
        history.replaceState(null, "", "#statua");
      }
      dispatch({ type: "navigate", phase: target });
    };
    window.addEventListener("popstate", change);
    window.addEventListener("hashchange", change);
    return () => {
      window.removeEventListener("popstate", change);
      window.removeEventListener("hashchange", change);
    };
  }, [state.order]);
  useEffect(() => {
    if (location.hash === "#conferma" && !state.order)
      history.replaceState(null, "", "#statua");
  }, [state.order]);
  const canPause = playing;
  const togglePause = () => {
    if (paused) {
      BatcavernAudio.setPaused(false);
      BatcavernAudio.uiClick();
    }
    setPaused(!paused);
  };
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.repeat &&
        !event.defaultPrevented &&
        canPause
      ) {
        setPaused((previous) => !previous);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [canPause]);
  const showBackdrop =
    failed ||
    (!playing && !transition && viewPhase !== "showreel" && phase !== "start");
  const goStatue = () => navigate("showreel");
  const goCheckout = () => navigate("checkout");
  let navPhase: NavPhase;
  if (failed) navPhase = "loss";
  else if (phase === "reveal") navPhase = "win";
  else if (
    phase === "batcomputer" ||
    phase === "armeria" ||
    phase === "batmobile" ||
    transition
  )
    navPhase = "gamification";
  else navPhase = isRevealing ? "showreel" : phase;
  return (
    <div
      className="experience-shell"
      data-phase={viewPhase}
      data-paused={paused || undefined}
    >
      {showBackdrop && <BatcaveBackdrop isPaused={paused} />}
      <a
        className="skip-link"
        href="#experience-content"
        inert={paused || undefined}
        onClick={(e) => {
          e.preventDefault();
          heading.current?.focus();
        }}
      >
        Salta al contenuto
      </a>
      <Navbar
        phase={navPhase}
        onHome={() => navigate("start")}
        isMuted={muted}
        onToggleMute={() => {
          const next = !muted;
          BatcavernAudio.setMuted(next);
          if (!next) {
            BatcavernAudio.start();
            BatcavernAudio.uiClick();
          }
          setMuted(next);
        }}
        isPaused={paused}
        onTogglePause={canPause ? togglePause : undefined}
        onOrder={phase === "showreel" ? goCheckout : undefined}
        completedCount={phase === "tutorial" ? 0 : state.completed}
        timeLeft={phase === "tutorial" ? MISSION_SECONDS : time.timeLeft}
        progressTrack={progressTrack}
      />
      <main id="experience-content" ref={heading} tabIndex={-1}>
        <div
          inert={paused ? true : undefined}
          aria-hidden={paused ? true : undefined}
        >
          <Suspense
            fallback={
              <LoadingScreen />
            }
          >
            {phase === "start" && (
              <StartScreen
                onStart={() => {
                  BatcavernAudio.start();
                  dispatch({ type: "storytelling" });
                }}
              />
            )}
            {phase === "storytelling" && (
              <StorytellingScreen
                onBegin={() => dispatch({ type: "tutorial" })}
                isPaused={paused}
              />
            )}
            {phase === "tutorial" && (
              <TutorialScreen
                onComplete={() => dispatch({ type: "start" })}
              />
            )}
            {playing && (
              <ErrorBoundary key={run + scene} onExit={goStatue}>
                <GamificationScreen
                  key={run + scene}
                  scene={scene}
                  onProgress={(count) => {
                    dispatch({ type: "progress", count });
                    if (count === 5) {
                      BatcavernAudio.stopLaughs();
                      time.finish();
                    }
                  }}
                  baseCompleted={
                    scene === "batcomputer" ? 0 : scene === "armeria" ? 2 : 3
                  }
                  isPaused={paused}
                  isMuted={muted}
                  onNext={() => {
                    if (scene !== "batmobile") {
                      if (time.hasTime()) dispatch({ type: "next" });
                      return;
                    }
                    const elapsed = time.getResult();
                    if (elapsed !== null)
                      dispatch({ type: "win", time: elapsed });
                  }}
                  onReady={setRoomReady}
                  onExit={goStatue}
                  progressTrack={progressTrack}
                />
              </ErrorBoundary>
            )}
            {transition && !failed && (
              <SkipTransitionScreen
                key={phase}
                src={
                  phase === "transition1"
                    ? "./assets/videos/BatCaverna_PassaggioBatComputerAArmeria.mp4"
                    : "./assets/videos/BatCaverna_PassaggioArmeriaABatMobile.mp4"
                }
                isPaused={paused}
                reducedMotion={reduced}
                onEnded={() => dispatch({ type: "next" })}
              />
            )}
            {phase === "reveal" && (
              <MissionResultScreen
                won
                seconds={state.time}
                onContinue={() => navigate("statue-intro")}
              />
            )}
            {viewPhase === "showreel" && (
              <ShowreelScreen
                isRevealing={isRevealing}
                onRevealReady={finishReveal}
                onOrder={goCheckout}
              />
            )}
            {phase === "checkout" && (
              <CheckoutScreen
                onSuccess={(quantity, total) => {
                  dispatch({ type: "purchase", order: { quantity, total } });
                  history.pushState(null, "", "#conferma");
                }}
              />
            )}
            {phase === "thankyou" && state.order && (
              <ThankYouScreen
                order={state.order}
                onReturnHome={() => navigate("start")}
              />
            )}
            {status === "active" && (
              <JokerAudio
                isActive={playing && state.completed < 5}
                isMuted={muted}
                isPaused={paused}
              />
            )}
          </Suspense>
          {failed && (
            <MissionResultScreen
              won={false}
              seconds={0}
              onContinue={() => navigate("start")}
            />
          )}
        </div>
      </main>
      {paused && <PauseOverlay />}
      <Cursor />
    </div>
  );
}
