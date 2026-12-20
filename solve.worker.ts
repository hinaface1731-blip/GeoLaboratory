import { experiment } from "./forward";
self.onmessage = ({ data }) => {
  const result = experiment(
    data.spec,
    data.invert,
    (n, total) => self.postMessage({ n, total }),
    data.measurements,
  );
  self.postMessage({ result });
};
