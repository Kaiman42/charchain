const { contextBridge, ipcRenderer } = require('electron');

// We are not exposing any APIs to the renderer process for now.
// This file is here to enforce security best practices.