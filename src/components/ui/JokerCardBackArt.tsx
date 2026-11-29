export default function JokerCardBackArt({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={
        className ? "ds-card-back-art " + className : "ds-card-back-art"
      }
      aria-hidden="true"
    >
      <span className="ds-card-art-top">
        <img src="/assets/ds/card-back.png" alt="" draggable={false} />
      </span>
      <span className="ds-card-art-middle">
        <img src="/assets/ds/card-back.png" alt="" draggable={false} />
      </span>
      <span className="ds-card-art-bottom">
        <img src="/assets/ds/card-back.png" alt="" draggable={false} />
      </span>
    </div>
  );
}
