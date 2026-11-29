import { useCallback, useEffect, useRef, useState } from "react";
import { Button, LoadingScreen } from "../../components/ui/DesignSystem";

const REVEAL_MEDIA = "/assets/videos/reveal-showreel";
const STALL_TIMEOUT_MS = 15000;

export default function StatueReveal({ onEnd }: { onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<
    "loading" | "playing" | "blocked" | "failed" | "ended"
  >("loading");
  const [retry, setRetry] = useState(0);
  const cacheBust = retry ? "?retry=" + retry : "";

  const fail = useCallback(() => {
    video.current?.pause();
    setStatus("failed");
  }, []);

  const play = useCallback(() => {
    const current = video.current;
    if (!current) return;

    void current.play().catch((error: DOMException) => {
      if (current !== video.current || error.name === "AbortError") return;
      if (error.name === "NotAllowedError") {
        setStatus("blocked");
      } else {
        fail();
      }
    });
  }, [fail]);

  useEffect(() => {
    play();
  }, [play, retry]);

  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(fail, STALL_TIMEOUT_MS);
    return () => window.clearTimeout(timeout);
  }, [fail, status, retry]);

  return (
    <>
      <video
        key={retry}
        ref={video}
        className="ds-reveal-video"
        aria-label="Reveal della statua di Batman"
        poster={REVEAL_MEDIA + "-poster.webp"}
        preload="auto"
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        onPlaying={() => setStatus("playing")}
        onWaiting={() =>
          setStatus((previous) =>
            previous === "playing" ? "loading" : previous,
          )
        }
        onError={(event) => {
          // An error on a source still lets the browser try the next format.
          if (event.target === event.currentTarget) fail();
        }}
        onEnded={(event) => {
          if (!event.currentTarget.ended) return;
          setStatus("ended");
          onEnd();
        }}
      >
        <source src={REVEAL_MEDIA + ".mp4" + cacheBust} type="video/mp4" />
        <source
          src={REVEAL_MEDIA + ".webm" + cacheBust}
          type="video/webm"
          onError={fail}
        />
      </video>
      {status === "loading" && (
        <LoadingScreen
          className="statue-loading"
          srLabel="Caricamento del reveal della statua…"
        />
      )}
      {status === "blocked" && (
        <div className="ds-reveal-action">
          <Button
            onClick={() => {
              setStatus("loading");
              play();
            }}
          >
            Riproduci il reveal
          </Button>
        </div>
      )}
      {status === "failed" && (
        <div className="ds-reveal-action">
          <p className="ds-body" role="status">
            Il browser non riesce a riprodurre il reveal.
          </p>
          <Button
            onClick={() => {
              setStatus("loading");
              setRetry((previous) => previous + 1);
            }}
          >
            Riprova
          </Button>
        </div>
      )}
    </>
  );
}
