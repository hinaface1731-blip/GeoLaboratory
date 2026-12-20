import { compareProfile } from "./traverse";
import { parseBasin } from "./basin";
self.onmessage = ({ data }) =>
  self.postMessage(compareProfile(parseBasin(data)));
