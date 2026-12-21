import { deepProfile } from "./deepProfile";
self.onmessage = ({ data }) =>
  self.postMessage(deepProfile(data.world, data.refine));
