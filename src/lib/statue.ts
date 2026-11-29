export const STATUE_NAME = "La veglia di Gotham";
export const STATUE_PRICE = 12_900;
export const ORDER_LABEL = "Ordina la statua";

const integerEuro = new Intl.NumberFormat("it-IT");

export function formatEuro(amount: number) {
  return `${integerEuro.format(amount)} €`;
}
