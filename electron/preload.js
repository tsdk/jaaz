/**
 * Electron 预加载脚本（Preload）
 *
 * 【运行环境】在渲染页面加载前执行，可访问部分 Node/Electron API，通过 contextBridge 暴露给页面。
 * 【安全模型】主进程关闭了 nodeIntegration，页面只能通过此处白名单方法访问能力。
 *
 * 【对应主进程】electron/main.js 中 ipcMain.handle(...) 与 ipcHandlers.js 注册的通道名需与此处一致。
 * 【前端调用】react/src/types/electron.d.ts 声明 window.electronAPI；页面中使用 window.electronAPI.xxx()
 */
const { contextBridge, ipcRenderer } = require('electron')

// const ipcHandlers = require("./ipcHandlers");

// console.log("Available IPC handlers:", Object.keys(ipcHandlers));

// // Dynamically build API based on handler function names
// const exposedAPI = {};
// for (const name of Object.keys(ipcHandlers)) {
//   exposedAPI[name] = (...args) => {
//     console.log(`Calling IPC handler: ${name} with args:`, args);
//     return ipcRenderer.invoke(name, ...args);
//   };
// }

// console.log("Exposing API with methods:", Object.keys(exposedAPI));

contextBridge.exposeInMainWorld('electronAPI', {
  /** 使用系统浏览器打开外链（shell.openExternal） */
  openBrowserUrl: (url) => ipcRenderer.invoke('open-browser-url', url),

  /** 一键发帖到小红书/B站/YouTube 等（主进程内 Playwright 自动化，见 ipcHandlers.js） */
  publishPost: (...args) => {
    return ipcRenderer.invoke('publishPost', ...args)
  },

  /** 系统文件选择：图片（多选）、视频（单文件）→ 对应 main.js 里 dialog.showOpenDialog */
  pickImage: () => ipcRenderer.invoke('pick-image'),
  pickVideo: () => ipcRenderer.invoke('pick-video'),

  /** ComfyUI：安装 / 卸载 / 取消安装 / 查询是否已安装（fork comfyUIInstaller.js 子进程） */
  installComfyUI: () => ipcRenderer.invoke('install-comfyui'),
  uninstallComfyUI: () => ipcRenderer.invoke('uninstall-comfyui'),
  cancelComfyUIInstall: () => ipcRenderer.invoke('cancel-comfyui-install'),
  checkComfyUIInstalled: () => ipcRenderer.invoke('check-comfyui-installed'),
  // Add ComfyUI process management methods
  /** ComfyUI 本地进程启停与状态（comfyUIManager.js） */
  startComfyUIProcess: () => ipcRenderer.invoke('start-comfyui-process'),
  stopComfyUIProcess: () => ipcRenderer.invoke('stop-comfyui-process'),
  getComfyUIProcessStatus: () =>
    ipcRenderer.invoke('get-comfyui-process-status'),

  /** 自动更新：检查更新、退出并安装（逻辑在 main.js + electron-updater） */
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  restartAndInstall: () => ipcRenderer.invoke('restart-and-install'),

  /** 监听主进程推送的「更新已下载」事件 */
  onUpdateDownloaded: (callback) => {
    ipcRenderer.on('update-downloaded', (event, info) => callback(info))
  },
  removeUpdateDownloadedListener: () => {
    ipcRenderer.removeAllListeners('update-downloaded')
  },
})
