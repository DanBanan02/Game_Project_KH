// npm run menu. Use the project's own Vite installation when available.
import { createServer as httpServer } from "node:http";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const page = "/Controller/meny/index.html";
const port = 5173;

async function launch() {
    let vite;
    try {
        vite = await import("vite");
    } catch (error) {
        // A project copied from another OS can have incompatible native bindings.
        if (!["ERR_MODULE_NOT_FOUND", "MODULE_NOT_FOUND", "ERR_DLOPEN_FAILED"].includes(error.code)
            && !/native binding|Cannot find module/.test(error.message)) throw error;

        console.log("Vite is unavailable. Using the local Node server.");
        return serveFiles();
    }

    const server = await vite.createServer({
        root: fileURLToPath(root),
        mode: "game",
        server: { port, open: page }
    });
    await server.listen();
    server.printUrls();
    console.log("Main Menu:", new URL(page, server.resolvedUrls.local[0]).href);
}

// The game and editor are plain HTML, JS, CSS and assets. The fallback
// serves only their files on the local machine. No build or install is needed.
function serveFiles() {
    const types = {
        ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".json": "application/json",
        ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif"
    };
    const allowed = /^\/(?:Controller|Data|Display|Editor|Assets|Levels|LDtk\/Art)\/(?:[\w-]+\/)*[\w-]+\.[a-z]+$/;

    const server = httpServer(async (request, response) => {
        try {
            const path = request.url.split("?")[0];
            const file = path === "/" || path === "/Controller/meny/" ? page : path;
            const type = types[extname(file)];
            if (!allowed.test(file) || !type || !["GET", "HEAD"].includes(request.method)) {
                response.writeHead(404).end();
                return;
            }
            const body = await readFile(new URL(file.slice(1), root));
            response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
            response.end(request.method === "HEAD" ? undefined : body);
        } catch {
            response.writeHead(404).end();
        }
    });

    let selected = port;
    server.on("error", error => {
        if (error.code === "EADDRINUSE" && selected === port) {
            selected = 5175;
            server.listen(selected, "127.0.0.1");
        } else {
            console.error("Cannot start the menu server:", error.message);
            process.exitCode = 1;
        }
    });
    server.on("listening", () => {
        const url = "http://localhost:" + selected + page;
        console.log("Main Menu:", url);
        if (process.env.BROWSER === "none") return;

        const windows = process.platform === "win32";
        const app = windows ? "rundll32.exe" : process.platform === "darwin" ? "open" : "xdg-open";
        const args = windows ? ["url.dll,FileProtocolHandler", url] : [url];
        const browser = spawn(app, args, { detached: true, stdio: "ignore" });
        browser.on("error", () => console.log("Open the menu URL above in a browser."));
        browser.unref();
    });
    server.listen(selected, "127.0.0.1");
}

await launch();
