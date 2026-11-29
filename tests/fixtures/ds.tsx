import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  IconButton,
  Timer,
  Logos,
  Cursor,
  CursorGraphic,
  RadioOption,
  type Tone,
  type IconName,
} from "../../src/components/ui/DesignSystem";
import FormInput from "../../src/components/ui/FormInput";
import JokerCard from "../../src/features/mission/JokerCard";
import "../../src/index.css";

const typographyRoles = [
  {
    role: "Display XL",
    className: "ds-display",
    nodes: ["1:166", "264:1481", "164:658", "264:1483"],
  },
  {
    role: "Heading L",
    className: "ds-heading-l",
    nodes: ["1:161", "264:1493", "164:664", "264:1495"],
  },
  {
    role: "Heading M",
    className: "ds-heading",
    nodes: ["1:165", "264:1485", "164:660", "264:1487"],
  },
  {
    role: "Body default",
    className: "ds-body-space",
    nodes: ["1:164", "264:1497", "164:666", "264:1499"],
  },
  {
    role: "Body small",
    className: "ds-body-small-space",
    nodes: ["1:163", "264:1489", "164:662", "264:1491"],
  },
  {
    role: "Caption XS",
    className: "ds-caption",
    nodes: ["1:162", "264:1501", "164:668", "264:1503"],
  },
];

const typographyVariants = [
  { font: "Space Grotesk", weight: 700, className: "ds-bold" },
  { font: "Space Grotesk", weight: 400, className: "ds-regular" },
  { font: "Poppins", weight: 700, className: "ds-bold ds-poppins" },
  { font: "Poppins", weight: 400, className: "ds-regular ds-poppins" },
];

function Foundations() {
  return (
    <>
      <section data-figma-node="395:14601" aria-label="Colori primitivi">
        {(["yellow", "purple", "black", "white"] as const).map((color) => (
          <div
            key={color}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div
              data-color={color}
              style={{
                width: 70,
                height: 70,
                backgroundColor: `var(--${color})`,
              }}
            />
            <span className="ds-caption ds-bold ds-white">{color}</span>
          </div>
        ))}
      </section>
      <section
        data-figma-node="395:14600"
        aria-label="Varianti tipografiche"
        style={{ display: "grid", gap: 24 }}
      >
        {typographyRoles.map(({ role, className, nodes }) => (
          <div
            key={role}
            data-type-role={role}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 32,
              alignItems: "center",
            }}
          >
            <span className="ds-caption ds-white" style={{ width: 100 }}>
              {role}
            </span>
            {typographyVariants.map((variant, index) => (
              <p
                key={nodes[index]}
                className={`${className} ${variant.className}`}
                data-figma-node={nodes[index]}
                data-font={variant.font}
                data-weight={variant.weight}
                aria-label={`${role}, ${variant.font} ${variant.weight}`}
              >
                Gotham
              </p>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}

function Field() {
  const [value, setValue] = useState("");
  return (
    <FormInput
      label="LABEL"
      placeholder="PLACEHOLDER"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      error={value === "invalid" ? "SUPPORTING TEXT" : undefined}
      success={value === "VALID" ? "VALID VALUE" : undefined}
    />
  );
}
function Card() {
  const [active, setActive] = useState(false);
  return (
    <JokerCard
      id={99}
      riddle="Non è un uomo, non è un mostro, non è un re... eppure tutta Gotham trattiene il fiato quando compare nel cielo notturno."
      options={["Joker", "Batsegnale", "Pinguino", "Arkham"]}
      correctAnswer="Batsegnale"
      active={active}
      disabled={false}
      hint={false}
      onOpen={() => setActive(true)}
      onClose={() => setActive(false)}
      onSuccess={() => {}}
      onKeyboardFocus={() => {}}
    />
  );
}
function Fixture() {
  return (
    <main
      style={{
        padding: 80,
        display: "flex",
        flexDirection: "column",
        gap: 80,
        alignItems: "flex-start",
      }}
    >
      <h1 className="ds-heading">Verifica componenti Figma</h1>
      <div style={{ display: "flex", gap: 80, flexWrap: "wrap" }}>
        {(["primary", "secondary"] as Tone[]).map((tone) => (
          <section
            key={tone}
            style={{ display: "flex", gap: 40, alignItems: "center" }}
          >
            {(["big", "medium", "small"] as const).map((size) => (
              <div
                key={size}
                style={{ display: "grid", justifyItems: "start", gap: 16 }}
              >
                <Button tone={tone} size={size} data-testid={`${tone}-${size}`}>
                  BUTTON
                </Button>
                <Button
                  tone={tone}
                  size={size}
                  disabled
                  data-testid={`${tone}-${size}-disabled`}
                >
                  BUTTON
                </Button>
                <Button
                  tone={tone}
                  size={size}
                  emphasis
                  data-testid={`${tone}-${size}-pressed`}
                >
                  BUTTON
                </Button>
              </div>
            ))}
          </section>
        ))}
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        {(
          [
            "chevron-left",
            "chevron-right",
            "audio-off",
            "audio-on",
            "play",
            "pause",
          ] as IconName[]
        ).map((icon) => (
          <IconButton key={icon} icon={icon} aria-label={icon} />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
        {(["primary", "secondary"] as const).map((tone) => (
          <div key={tone} style={{ display: "flex", gap: 24 }}>
            <IconButton tone={tone} icon="play" aria-label={`${tone} attivo`} />
            <IconButton
              tone={tone}
              icon="play"
              disabled
              aria-label={`${tone} disabilitato`}
            />
            <IconButton
              tone={tone}
              icon="play"
              emphasis
              aria-label={`${tone} premuto`}
            />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 80, alignItems: "center" }}>
        {(["primary", "secondary"] as Tone[]).map((tone) => (
          <section
            key={tone}
            style={{ display: "flex", gap: 40, alignItems: "center" }}
          >
            <Timer seconds={180} tone={tone} />
            <Timer seconds={180} tone={tone} small />
          </section>
        ))}
      </div>
      <Logos />
      <Field />
      <fieldset>
        <legend className="ds-heading">Selezione pagamento</legend>
        <RadioOption
          name="fixture-payment"
          label="Prima opzione"
          defaultChecked
        />
        <RadioOption name="fixture-payment" label="Seconda opzione" />
        <RadioOption
          name="fixture-payment"
          label="Opzione disabilitata"
          disabled
        />
      </fieldset>
      <Card />
      <Foundations />
      <section
        aria-label="Varianti del cursore"
        data-figma-node="395:14842"
        style={{ display: "flex", flexWrap: "wrap", gap: 110, padding: 54 }}
      >
        {(["primary", "secondary", "tertiary", "quarter"] as const).map(
          (color) => (
            <div key={color} data-cursor-color={color}>
              <CursorGraphic color={color} />
            </div>
          ),
        )}
      </section>
      <Cursor />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
