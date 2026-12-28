import { app, BrowserWindow, dialog, ipcMain, net, protocol, safeStorage, session, shell } from 'electron';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ui = app.isPackaged ? path.join(here, 'ui') : path.join(here, '..');
const START = 'app://manager/admin/index.html', keyFile = () => path.join(app.getPath('userData'), 'access-key');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();

function open() {
  const win = new BrowserWindow({ width: 1180, height: 820, minWidth: 380, minHeight: 500, title: 'Vinod Enterprise Manager', backgroundColor: '#ffffff', autoHideMenuBar: true, webPreferences: { preload: path.join(here, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://manager/')) e.preventDefault(); });
  // Closing with unsaved changes: ask, because Electron would otherwise silently refuse to close.
  win.webContents.on('will-prevent-unload', (e) => { if (dialog.showMessageBoxSync(win, { type: 'question', message: 'Close without saving your changes?', buttons: ['Keep editing', 'Close'], defaultId: 0, cancelId: 0 }) === 1) e.preventDefault(); });
  win.loadURL(START);
}
const ours = (e) => e.senderFrame?.url.startsWith('app://manager/');
ipcMain.handle('key:get', (e) => { try { return ours(e) && safeStorage.isEncryptionAvailable() && (process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text') ? safeStorage.decryptString(fs.readFileSync(keyFile())) : null; } catch { return null; } });
ipcMain.handle('key:set', (e, k) => { if (ours(e) && typeof k === 'string' && safeStorage.isEncryptionAvailable() && (process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text')) fs.writeFileSync(keyFile(), safeStorage.encryptString(k), { mode: 0o600 }); });
ipcMain.handle('key:clear', (e) => { if (ours(e)) fs.rmSync(keyFile(), { force: true }); });

app.whenReady().then(() => {
  protocol.handle('app', (req) => { const file = path.normalize(path.join(ui, decodeURIComponent(new URL(req.url).pathname))); return ['admin', 'assets'].some((d) => file.startsWith(path.join(ui, d) + path.sep)) ? net.fetch(pathToFileURL(file).href) : new Response('Not found', { status: 404 }); });
  session.defaultSession.setPermissionRequestHandler((_w, _p, done) => done(false));
  open(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open(); });
});
app.on('second-instance', () => { const [w] = BrowserWindow.getAllWindows(); if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
