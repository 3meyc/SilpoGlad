import type { CounterSnapshot, CounterStep } from "@app-types/counter";

const counter = $state<CounterSnapshot>({ value: 0, step: 1 });

export const counterStore = counter;

export function increment(): void {
  counter.value += counter.step;
}

export function decrement(): void {
  counter.value -= counter.step;
}

export function setStep(step: CounterStep): void {
  counter.step = step;
}

export function reset(): void {
  counter.value = 0;
  counter.step = 1;
}
