import { experiment, type Settings, type Survey, type Run } from "./model.ts";

// Keep only the last grid. Start and prior affect the optimizer, not the data misfit map.
let previous: { key: string; grid: Run["grid"] } | undefined;
self.onmessage = ({
  data,
}: {
  data: { survey: Survey; settings: Settings };
}) => {
  const { survey, settings } = data;
  const { band, noise, shift, seed, data: channel } = settings;
  const key = JSON.stringify([survey, band, noise, shift, seed, channel]);
  const result = experiment(
    survey,
    settings,
    previous?.key === key ? previous.grid : undefined,
    (progress) => self.postMessage({ progress }),
  );
  previous = { key, grid: result.grid };
  self.postMessage({ result });
};
