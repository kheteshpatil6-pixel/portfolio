const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data.js");
const RESUME_FILE = path.join(ROOT, "resume.pdf");
const MAX_BODY_BYTES = 12 * 1024 * 1024; // 12 MB for screenshots / PDFs

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function handleSave(req, res) {
  let size = 0;
  const chunks = [];

  req.on("data", (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      req.destroy();
      return sendJson(res, 413, { ok: false, error: "Payload too large" });
    }
    chunks.push(chunk);
  });

  req.on("end", () => {
    if (res.writableEnded) return;
    try {
      const body = Buffer.concat(chunks).toString("utf8");
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !parsed.profile) {
        return sendJson(res, 400, { ok: false, error: "Invalid portfolio data" });
      }
      const output =
        "// All website content. Edit via admin.html\nwindow.SITE_DATA = " +
        JSON.stringify(parsed, null, 2) +
        ";\n";
      fs.writeFileSync(DATA_FILE, output, "utf8");
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message || "Failed to save" });
    }
  });
}

const server = http.createServer((req, res) => {
  const rawPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (req.method === "GET" && rawPath === "/api/health") {
    return sendJson(res, 200, { ok: true, mode: "local-cms" });
  }

  if (req.method === "POST" && rawPath === "/api/save") {
    return handleSave(req, res);
  }

  if (req.method === "POST" && rawPath === "/api/upload-resume") {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        req.destroy();
        return sendJson(res, 413, { ok: false, error: "PDF too large (max 12 MB)" });
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (res.writableEnded) return;
      const buf = Buffer.concat(chunks);
      if (buf.length < 5 || buf.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return sendJson(res, 400, { ok: false, error: "Please upload a valid PDF file" });
      }
      try {
        fs.writeFileSync(RESUME_FILE, buf);
        return sendJson(res, 200, { ok: true, path: "resume.pdf", size: buf.length });
      } catch (err) {
        return sendJson(res, 500, { ok: false, error: err.message || "Failed to save PDF" });
      }
    });
    return;
  }

  const relPath = rawPath === "/" ? "index.html" : rawPath.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("404 Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
  console.log(`Admin CMS running at http://localhost:${PORT}/admin.html`);
});
