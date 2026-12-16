const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(app.getPath('documents'), 'ProjectYouPlanner');
const DATA_FILE = path.join(DATA_DIR, 'planner-data.json');

let mainWindow = null;
let lastWriteTime = 0;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readPlannerFile() {
  try {
    ensureDataDir();
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writePlannerFile(data) {
  try {
    ensureDataDir();
    lastWriteTime = Date.now();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch {
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 390,
    minHeight: 700,
    title: 'Project You — Ultimate Life Planner',
    backgroundColor: '#1a1228',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.ELECTRON_DEV === '1') {
    mainWindow.loadURL('http://localhost:5174/');
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Watch planner-data.json so external edits (e.g. by Jarvis) update the UI live
  ensureDataDir();
  if (fs.existsSync(DATA_FILE)) {
    fs.watch(DATA_FILE, () => {
      if (Date.now() - lastWriteTime < 600) return;
      const updated = readPlannerFile();
      if (updated && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('planner:external-update', updated);
      }
    });
  }
}

ipcMain.handle('planner:read', () => readPlannerFile());
ipcMain.handle('planner:write', (_evt, data) => writePlannerFile(data));
ipcMain.handle('planner:path', () => DATA_FILE);

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
