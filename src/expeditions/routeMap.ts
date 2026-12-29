import type { Ore } from "./state.ts";
import type { T } from "./profile.ts";
import { line } from "../../expeditions.ts";
// Flat, synthetic traverse. No terrain correction or coordinates outside the profile.
export function routeMap(s: Ore, t: T) {
  const sites = line
    .map((x, p) => {
      const planned = s.plan.filter((o) => o.p === p);
      const done = s.run.surveys.some((o) => o.p === p);
      return `<g transform="translate(${60 + p * 100} 72)">
 ${done ? '<circle r="23" stroke="#985323" stroke-width="4" fill="white"/>' : ""}
 <circle r="10" stroke="#183e31" stroke-width="3" fill="white"/>
 ${planned.map(({ m }) => (m === 0 ? '<path fill="#174c40" d="M-14 -14h28v-22h-28Z"/><path d="M-6 -36v-6h12v6M-14 -12h28" fill="none" stroke="#174c40" stroke-width="4"/>' : '<path stroke="#803e1f" stroke-width="5" d="M0 10v32"/><circle cy="36" r="9" fill="#803e1f"/>')).join("")}
 <text y="74" text-anchor="middle">${x}</text></g>`;
    })
    .join("");
  return `<figure class="oreTraverse"><svg viewBox="0 0 720 160" role="img" aria-label="${t("План наблюдений. Семь станций вдоль профиля. Выбранные приборы отмечены у точек.", "Survey plan. Seven stations along a line. Selected instruments appear at each site.")}">
 <rect width="720" height="160" fill="#eaf0e4"/>
 <path d="M0 0H305L253 40 127 21 5 61H0ZM720 0H442L492 26 543 16 673 52H720Z" fill="#c6d9c0"/>
 <path d="M314 -8Q410 24 400 72T520 168" fill="none" stroke="#94c2ce" stroke-width="17"/>
 <path d="M15 72H705" stroke="#fff9e6" stroke-width="13"/>
 <path d="M20 72H700" stroke="#7b694a" stroke-dasharray="9 5" stroke-width="3"/>
 ${sites}</svg><figcaption>${t("Схема маршрута · Квадрат — гравиметр, шток — магнитометр, кольцо — посещённая станция.", "Traverse sketch · Square for gravity, pole for magnetics, ring for a visited site.")}</figcaption></figure>`;
}
