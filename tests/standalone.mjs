import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../GeoLab.html", import.meta.url));
const server = createServer((req, res) => {
  if (req.url !== "/GeoLab.html") {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=UTF-8" });
  res.end(html);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
server.unref();
export const standalone =
  "http://127.0.0.1:" + server.address().port + "/GeoLab.html";
