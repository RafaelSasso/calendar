const http = require("http");
const fs = require("fs");
const path = require("path");
const net = require("net");

const workspaceRoot = __dirname;
const port = Number(process.env.PORT || 8000);

function loadEnvFile() {
  const envPath = path.join(workspaceRoot, ".env");

  if (!fs.existsSync(envPath)) {
    return {};
  }

  const content = fs.readFileSync(envPath, "utf8");
  return content.split(/\r?\n/).reduce((accumulator, line) => {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith("#")) {
      return accumulator;
    }

    const equalsIndex = trimmedLine.indexOf("=");

    if (equalsIndex === -1) {
      return accumulator;
    }

    const key = trimmedLine.slice(0, equalsIndex).trim();
    const value = trimmedLine.slice(equalsIndex + 1).trim();

    accumulator[key] = value;
    return accumulator;
  }, {});
}

const env = loadEnvFile();

function sendFile(response, filePath, contentType) {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    response.writeHead(200, { "Content-Type": contentType });
    response.end(data);
  });
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const { pathname } = requestUrl;

  if (pathname === "/env.js") {
    const apiKey = JSON.stringify(env.VITE_HOLIDAY_API_KEY || "");
    response.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    response.end(`window.HOLIDAY_API_KEY = ${apiKey};`);
    return;
  }

  if (pathname === "/" || pathname === "/index.html") {
    sendFile(response, path.join(workspaceRoot, "index.html"), "text/html; charset=utf-8");
    return;
  }

  if (pathname === "/script.js") {
    sendFile(response, path.join(workspaceRoot, "script.js"), "application/javascript; charset=utf-8");
    return;
  }

  if (pathname === "/styles.css") {
    sendFile(response, path.join(workspaceRoot, "styles.css"), "text/css; charset=utf-8");
    return;
  }

  if (pathname === "/logo-placeholder.svg") {
    sendFile(response, path.join(workspaceRoot, "logo-placeholder.svg"), "image/svg+xml");
    return;
  }

  if (pathname === "/tke-logo.png") {
    sendFile(response, path.join(workspaceRoot, "tke-logo.png"), "image/png");
    return;
  }

  response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("Not found");
});

function isPortAvailable(candidatePort) {
  return new Promise(resolve => {
    const probe = net.createServer();

    probe.once("error", () => resolve(false));
    probe.once("listening", () => {
      probe.close(() => resolve(true));
    });

    probe.listen(candidatePort, "0.0.0.0");
  });
}

(async () => {
  let currentPort = port;

  while (!(await isPortAvailable(currentPort))) {
    currentPort += 1;
  }

  server.listen(currentPort, () => {
    console.log(`Calendar running at http://localhost:${currentPort}`);
  });
})();