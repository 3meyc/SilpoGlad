import { DEFAULT_LOCALE } from "@consts/app";

export function formatNumber(value: number, locale: string = DEFAULT_LOCALE): string {
  return new Intl.NumberFormat(locale).format(value);
}
