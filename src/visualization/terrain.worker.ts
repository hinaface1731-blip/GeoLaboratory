import { outcrop, type Property } from "./outcrop";
import type { World } from "../../spatial";
self.onmessage = ({
  data,
}: {
  data: {
    world: World;
    key: Property;
    show: boolean;
    width: number;
    height: number;
  };
}) => {
  const canvas = new OffscreenCanvas(data.width, data.height);
  outcrop(canvas, data.world, data.key, data.show);
  const frame = canvas.transferToImageBitmap();
  self.postMessage({ frame }, { transfer: [frame] });
};
