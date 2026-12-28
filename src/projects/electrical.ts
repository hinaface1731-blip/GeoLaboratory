import { valid, type Stack } from "../vesLayers/model.ts";
import { acquire, type Setup } from "../ertQC/model.ts";
export const layerKey = "geolab-ves-layers/1",
  qcKey = "geolab-ert-qc/1";
export function parseLayers(value: unknown) {
  const { model, reference, array } = value as {
    model: Stack;
    reference: Stack;
    array: "W" | "S";
  };
  if (!valid(model) || !valid(reference) || !["W", "S"].includes(array))
    throw RangeError("VES settings");
  const copy = ({ rho, h }: Stack) => ({ rho, h });
  return { model: copy(model), reference: copy(reference), array };
}
export function parseQC(value: unknown) {
  const { settings, prediction, selected } = value as {
    settings: Setup;
    prediction: string;
    selected: number;
  };
  const { array, rho, poor, noise, spike } = settings;
  const rows = acquire(settings);
  if (
    !["", "R", "U"].includes(prediction) ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected >= rows.length
  )
    throw RangeError("ERT QC selection");
  return { settings: { array, rho, poor, noise, spike }, prediction, selected };
}
