export type CounterStep = 1 | 5 | 10;

export interface CounterSnapshot {
  value: number;
  step: CounterStep;
}
