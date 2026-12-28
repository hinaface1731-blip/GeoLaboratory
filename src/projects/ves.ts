import { valid, type Model, type ArrayType } from "../../sounding.ts";
export type State = {
  prior?: Model;
  array: ArrayType;
  blind: boolean;
  model: Model;
  task: number;
  seed: number;
  noise: number;
  lambda: number;
};
export function parseState(raw: string): State {
  const v = JSON.parse(raw);
  if (
    v &&
    valid(v.model) &&
    (v.prior === undefined || valid(v.prior)) &&
    ["W", "S"].includes(v.array) &&
    typeof v.blind === "boolean" &&
    [0, 1, 2].includes(v.task) &&
    [1, 3, 5, 10].includes(v.noise) &&
    [0, 1, 10, 100].includes(v.lambda) &&
    Number.isInteger(v.seed) &&
    v.seed >= 1 &&
    v.seed <= 9999
  ) {
    const { model, array, blind, task, noise, lambda, seed } = v;
    return { model, array, blind, task, noise, lambda, seed, prior: v.prior };
  }
  throw RangeError("VES schema");
}
