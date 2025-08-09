const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let backendProcess;

function createWindow() {
    const win = new BrowserWindow({
        width: 600,
        height: 900,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    win.loadFile(path.join(__dirname, "index.html"));

    // ✅ Abre DevTools para depuración
    win.webContents.openDevTools();
}

app.whenReady().then(() => {
    const backendPath = path.join(__dirname, "..", "backend", "app.py");

    // ✅ Mostrá salida del backend (stderr/stdout) para debug
    backendProcess = spawn("python3", [backendPath], {
        cwd: path.join(__dirname, "..", "backend"),
        stdio: "inherit",
    });

    createWindow();
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        process.exit();
    }
});
