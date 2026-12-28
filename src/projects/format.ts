import { parseLayers, parseQC, layerKey, qcKey } from "./electrical.ts";
import { acquire } from "../ertQC/model.ts";
import { forward } from "../vesLayers/model.ts";
import { spacings } from "../../sounding.ts";
import {
  parseWorld,
  readWorld,
  worldFormat,
  initialVolume,
  type World,
  fieldSolver,
  gridX,
  borehole,
} from "../../spatial.ts";
import { parseBasin, column } from "../../basin.ts";
import { parseRecipe, recipeKey } from "../../mineralPhysics.ts";
import { velocities, parseAcoustic } from "../../acoustic.ts";
import { oreKey, validateOre, oreReport } from "../expeditions/state.ts";
import { storageKey, parseMT, initial } from "../mt/state.ts";
import { evaluate, sample, target } from "../mt/model.ts";
import { parseState } from "./ves.ts";

const format = "geolab-project/1";
const basin = "geolab-basin/1",
  acoustic = "geolab-acoustic/1",
  ves = "geolab.ves.v1";
const journal = "geolab-journal/1",
  archiveKey = "geolab-archive/1";
export const blank = () => ({
  title: "GeoLab",
  goal: "",
  interpretation: "",
  notes: "",
  conclusions: "",
});
export type Journal = ReturnType<typeof blank>;
type Snapshot = { time: string; world: World };
function cleanJournal(raw: Journal) {
  const j = blank();
  for (const k of Object.keys(j) as (keyof Journal)[]) {
    if (
      typeof raw?.[k] !== "string" ||
      raw[k].length > (k === "title" ? 100 : 4000)
    )
      throw RangeError("journal");
    j[k] = raw[k];
  }
  return j;
}
function snapshot(s: Snapshot) {
  if (!s || typeof s.time !== "string" || !Number.isFinite(Date.parse(s.time)))
    throw RangeError("snapshot");
  return { time: new Date(s.time).toISOString(), world: parseWorld(s.world) };
}
function checkHistory(list: Snapshot[]) {
  if (!Array.isArray(list) || list.length > 20) throw RangeError("history");
  return list.map(snapshot);
}
export function readProject(value: unknown) {
  if (!value || typeof value !== "object") throw RangeError("file");
  const raw = value as Record<string, unknown>;
  const legacy = raw.format === basin,
    imported = raw.format === format;
  if (!legacy && !imported && raw.format !== worldFormat)
    throw RangeError("version");
  if (
    imported &&
    (raw.units !== "SI" ||
      !["ru", "en"].includes(String(raw.language)) ||
      typeof raw.language !== "string" ||
      typeof raw.saved !== "string" ||
      !Number.isFinite(Date.parse(raw.saved)))
  )
    throw RangeError("metadata");
  const world = legacy
    ? { basin: parseBasin(raw.model), volume: { ...initialVolume } }
    : parseWorld(imported ? raw.world : raw);
  const reference = legacy
    ? raw.snapshot == null
      ? null
      : { basin: parseBasin(raw.snapshot), volume: { ...initialVolume } }
    : raw.reference == null
      ? null
      : parseWorld(raw.reference);
  const settings = imported ? parseMT(raw.mt) : parseMT(initial);
  const ore = !imported || raw.ore == null ? null : validateOre(raw.ore);
  const fit =
    imported && raw.solution != null
      ? parseMT({ ...settings, start: raw.solution }).start
      : null;
  return {
    format,
    units: "SI",
    language: imported ? String(raw.language) : "ru",
    saved: imported ? String(raw.saved) : new Date().toISOString(),
    world,
    reference,
    basinReference:
      imported && raw.basinReference !== undefined
        ? raw.basinReference === null
          ? null
          : parseBasin(raw.basinReference)
        : (reference?.basin ?? null),
    recipe: parseRecipe(raw.recipe, world.volume.contrast),
    acoustic:
      raw.acoustic === undefined && !imported
        ? { ...velocities }
        : parseAcoustic(raw.acoustic),
    journal: imported ? cleanJournal(raw.journal as Journal) : blank(),
    history: imported ? checkHistory(raw.history as Snapshot[]) : [],
    ves:
      imported && raw.ves != null ? parseState(JSON.stringify(raw.ves)) : null,
    layers: imported && raw.layers != null ? parseLayers(raw.layers) : null,
    qc: imported && raw.qc != null ? parseQC(raw.qc) : null,
    mt: settings,
    ore,
    solution: fit,
  };
}
export type Project = ReturnType<typeof readProject>;
export function results(p: Project) {
  const { world, mt, solution } = p;
  const f = fieldSolver(world.volume);
  const line = gridX.map((x) => {
    const { g, delta } = f.sample(x, world.volume.line);
    return { east_m: x, g_mGal: g, delta_nT: delta };
  });
  const { electric } = column(world.basin);
  const survey =
    mt.source === "target"
      ? target
      : { top: electric[3], truth: { r: electric[1], h: electric[4] } };
  const obs = solution ? sample(survey, mt) : [];
  return {
    line,
    vesLayers: p.layers
      ? {
          spacing_m: spacings,
          model_ohm_m: forward(p.layers.model, p.layers.array),
          reference_ohm_m: forward(p.layers.reference, p.layers.array),
        }
      : null,
    ertQC: p.qc?.prediction === "R" ? acquire(p.qc.settings) : null,
    well: borehole(world).intervals,
    mt: solution
      ? { obs, survey, fit: evaluate(solution, survey.top, obs, mt) }
      : null,
    expedition: p.ore?.stage === "report" ? oreReport(p.ore) : null,
  };
}
function load<T>(key: string, parse: (a: unknown) => T, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item !== null) return parse(JSON.parse(item));
  } catch {
    /* Preserve invalid entries until an explicit restore. */
  }
  return fallback;
}
const solutionKey = "geolab-mt-result/1";
export function cacheSolution(
  mt: Project["mt"],
  fit: NonNullable<Project["solution"]>,
) {
  try {
    const tag = JSON.stringify([
      mt,
      mt.source === "basin" ? readWorld().basin : null,
    ]);
    localStorage.setItem(solutionKey, JSON.stringify({ tag, fit }));
  } catch {
    // The lab can still export its own result without persistent storage.
  }
}
export function current() {
  const world = readWorld();
  const mt = load(storageKey, parseMT, parseMT(initial));
  const tag = JSON.stringify([mt, mt.source === "basin" ? world.basin : null]);
  const cached = load(
    solutionKey,
    (value) => {
      const raw = value as { tag: string; fit: unknown };
      return raw.tag === tag ? parseMT({ ...mt, start: raw.fit }).start : null;
    },
    null,
  );
  return readProject({
    format,
    units: "SI",
    language: localStorage.lang === "en" ? "en" : "ru",
    saved: new Date().toISOString(),
    world,
    basinReference: load(basin + "-reference", parseBasin, null),
    reference: load(worldFormat + "-reference", parseWorld, null),
    recipe: load(recipeKey, (v) => parseRecipe(v, world.volume.contrast), null),
    acoustic: load(acoustic, parseAcoustic, velocities),
    journal: load(journal, (v) => cleanJournal(v as Journal), blank()),
    history: load(archiveKey, (v) => checkHistory(v as Snapshot[]), []),
    layers: load(layerKey, parseLayers, null),
    qc: load(qcKey, parseQC, null),
    ves: load(ves, (v) => parseState(JSON.stringify(v)), null),
    mt,
    solution: cached,
    ore: load(oreKey, validateOre, null),
  });
}
export function saveNotes(j: Journal) {
  localStorage.setItem(journal, JSON.stringify(cleanJournal(j)));
}
export function saveSnapshot(p: Project) {
  const history = [
    { time: new Date().toISOString(), world: p.world },
    ...p.history,
  ].slice(0, 20);
  localStorage.setItem(archiveKey, JSON.stringify(history));
  p.history = history;
}
// Stage and validate everything before updating any legacy key. Roll back on quota failure.
export function restore(p: Project, onlyWorld = false) {
  const next = readProject(p);
  const { world, reference, mt } = next;
  const writes: Record<string, unknown> = {
    [basin]: world.basin,
    [worldFormat]: world.volume,
    [recipeKey]: next.recipe,
  };
  if (!onlyWorld)
    Object.assign(writes, {
      [worldFormat + "-reference"]: reference,
      [basin + "-reference"]: next.basinReference,
      [acoustic]: next.acoustic,
      [journal]: next.journal,
      [archiveKey]: next.history,
      [layerKey]: next.layers,
      [qcKey]: next.qc,
      [ves]: next.ves,
      [storageKey]: mt,
      [oreKey]: next.ore,
      [solutionKey]: next.solution
        ? {
            fit: next.solution,
            tag: JSON.stringify([
              mt,
              mt.source === "basin" ? world.basin : null,
            ]),
          }
        : null,
    });
  const before = new Map<string, string | null>();
  try {
    for (const [key, value] of Object.entries(writes)) {
      before.set(key, localStorage.getItem(key));
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (error) {
    for (const [key, value] of [...before].reverse())
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    throw error;
  }
}
