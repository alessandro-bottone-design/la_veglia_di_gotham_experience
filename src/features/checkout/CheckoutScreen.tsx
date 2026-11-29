import { useEffect, useRef, useState, type FormEvent } from "react";
import FormInput from "../../components/ui/FormInput";
import { Button, IconButton, RadioOption } from "../../components/ui/DesignSystem";
import { formatEuro, STATUE_NAME, STATUE_PRICE } from "../../lib/statue";

type Field = readonly [
  name: string,
  label: string,
  placeholder: string,
  type?: "email" | "password" | "tel",
];

const PERSONAL = [
  ["phone", "Numero di telefono", "+39 000 000 000", "tel"],
  ["fullName", "Nome e cognome", "Bruce Wayne"],
  ["email", "Email", "bruce.wayne@example.com", "email"],
  ["birthDate", "Data di nascita", "19/02/1980"],
  ["password", "Password", "••••••••", "password"],
] as const satisfies readonly Field[];
const SHIPPING_FIELDS = [
  ["region", "Regione", "Campania"],
  ["provincia", "Provincia", "NA"],
  ["city", "Città", "Napoli"],
  ["cap", "CAP", "80125"],
  ["address", "Indirizzo", "Villa Wayne, 1"],
] as const satisfies readonly Field[];
const CARD = [
  ["cardOwner", "Intestatario", "Bruce Wayne"],
  ["cardNumber", "Numero carta", "•••• •••• •••• 4242"],
  ["cardExpiry", "Data di scadenza", "••/••"],
  ["cardCvv", "CVV", "•••", "password"],
] as const satisfies readonly Field[];
const PAYMENT_METHODS = [
  ["paypal", "PayPal"],
  ["card", "Carta di credito o debito"],
] as const;
const STEPS = [
  {
    id: "395:14435",
    name: "personal",
    title: "Dati personali",
  },
  {
    id: "395:14435",
    name: "shipping",
    title: "Dati di spedizione",
  },
  {
    id: "395:14436",
    name: "payment",
    title: "Metodo di pagamento",
  },
  { id: "395:14437", name: "order", title: "Riepilogo" },
] as const;
type PaymentMethod = (typeof PAYMENT_METHODS)[number][0];

export default function CheckoutScreen({
  onSuccess,
}: {
  onSuccess: (quantity: number, total: number) => void;
}) {
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("paypal");
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const current = STEPS[step];
  const isOrder = current.name === "order";

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      const target = event.target instanceof Element ? event.target : null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable], a, [role="button"]',
        )
      )
        return;
      const focusedButton = target?.closest("button");
      if (
        focusedButton &&
        (!form.current?.contains(focusedButton) || event.key === " ")
      )
        return;
      const button =
        event.key === "ArrowLeft"
          ? backButton.current
          : event.key === "ArrowRight" || event.key === " "
            ? nextButton.current
            : null;
      if (!button || button.disabled) return;
      event.preventDefault();
      button.click();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (timer.current !== null) return;

    if (!isOrder) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    timer.current = setTimeout(() => {
      onSuccess(1, STATUE_PRICE);
    }, 4000);
  }

  const field = ([name, label, placeholder, type]: Field) => (
    <FormInput
      key={name}
      name={name}
      label={label}
      type={type}
      placeholder={placeholder}
      value={values[name] ?? ""}
      onChange={(event) => {
        const value = event.currentTarget.value;
        setValues((previous) => ({ ...previous, [name]: value }));
      }}
    />
  );

  return (
    <section
      className="ds-checkout"
      data-figma-node="395:15069"
      aria-labelledby="checkout-title"
    >
      <h1 id="checkout-title" className="ds-display">
        Ordine
      </h1>
      <form
        ref={form}
        noValidate
        autoComplete="off"
        onSubmit={advance}
        className={"ds-panel ds-checkout-card ds-checkout-" + current.name}
        aria-labelledby="checkout-step-title"
        data-figma-node={current.id}
      >
        <h2
          id="checkout-step-title"
          ref={heading}
          tabIndex={-1}
          className="ds-heading ds-glow-text"
        >
          {current.title}
        </h2>
        {current.name === "personal" && (
          <div className="ds-checkout-grid">{PERSONAL.map(field)}</div>
        )}
        {current.name === "shipping" && (
          <div className="ds-checkout-grid">{SHIPPING_FIELDS.map(field)}</div>
        )}
        {current.name === "payment" && (
          <fieldset className="ds-payment">
            <legend className="sr-only">Metodo di pagamento</legend>
            {PAYMENT_METHODS.map(([value, label]) => (
              <div key={value} className="ds-payment-option">
                <RadioOption
                  label={label}
                  name="paymentMethod"
                  value={value}
                  checked={method === value}
                  onChange={() => setMethod(value)}
                />
                {value === "card" && method === "card" && (
                  <div className="ds-card-fields" data-figma-node="392:13958">
                    {CARD.map(field)}
                  </div>
                )}
              </div>
            ))}
          </fieldset>
        )}
        {isOrder && (
          <dl className="ds-order-summary">
            <div>
              <dt>{STATUE_NAME}</dt>
              <dd>{formatEuro(STATUE_PRICE)}</dd>
            </div>
            <div>
              <dt>Trasporto</dt>
              <dd>Incluso</dd>
            </div>
            <div>
              <dt>Totale</dt>
              <dd>{formatEuro(STATUE_PRICE)}</dd>
            </div>
          </dl>
        )}
        <div className="ds-checkout-actions">
          {step > 0 && (
            <IconButton
              ref={backButton}
              icon="chevron-left"
              aria-label="Tappa precedente"
              disabled={loading}
              onClick={() => setStep(step - 1)}
            />
          )}
          {isOrder ? (
            <Button ref={nextButton} disabled={loading} type="submit">
              Conferma l’ordine
            </Button>
          ) : (
            <IconButton
              ref={nextButton}
              icon="chevron-right"
              aria-label="Tappa successiva"
              type="submit"
            />
          )}
        </div>
        {loading && (
          <p role="status" className="sr-only">
            Conferma dell’ordine in corso.
          </p>
        )}
      </form>
    </section>
  );
}
