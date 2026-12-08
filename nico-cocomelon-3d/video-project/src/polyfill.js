// Polyfill HTMLCanvasElement para node-canvas - DEBE CARGARSE PRIMERO
import { createCanvas } from 'canvas';

// Métodos de event target
const eventMethods = {
  _listeners: new Map(),
  addEventListener(type, listener, options) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push({ listener, options });
  },
  removeEventListener(type, listener, options) {
    if (!this._listeners.has(type)) return;
    const idx = this._listeners.get(type).findIndex(l => l.listener === listener);
    if (idx >= 0) this._listeners.get(type).splice(idx, 1);
  },
  dispatchEvent(event) {
    if (!this._listeners.has(event.type)) return true;
    this._listeners.get(event.type).forEach(l => { try { l.listener.call(this, event); } catch (e) {} });
    return !event.defaultPrevented;
  },
};

// Parchear createCanvas globalmente
const originalCreateCanvas = createCanvas;
global.createCanvas = function(width, height, type) {
  const canvas = originalCreateCanvas(width, height, type);
  // Añadir métodos directamente al canvas
  canvas._listeners = new Map();
  canvas.addEventListener = eventMethods.addEventListener.bind(canvas);
  canvas.removeEventListener = eventMethods.removeEventListener.bind(canvas);
  canvas.dispatchEvent = eventMethods.dispatchEvent.bind(canvas);
  canvas.style = {};
  canvas.clientWidth = width;
  canvas.clientHeight = height;
  const origGetContext = canvas.getContext.bind(canvas);
  canvas.getContext = function(contextType, attrs) {
    const ctx = origGetContext(contextType, attrs);
    if (ctx) {
      const origGetExt = ctx.getExtension.bind(ctx);
      ctx.getExtension = (name) => {
        const ext = origGetExt(name);
        if (ext && name === 'WEBGL_lose_context') return { loseContext: () => {}, restoreContext: () => {} };
        return ext;
      };
    }
    return ctx;
  };
  return canvas;
};

// Parchear HTMLCanvasElement global
global.HTMLCanvasElement = global.createCanvas;
global.HTMLCanvasElement.prototype = {
  _listeners: new Map(),
  addEventListener: eventMethods.addEventListener,
  removeEventListener: eventMethods.removeEventListener,
  dispatchEvent: eventMethods.dispatchEvent,
  style: {},
  clientWidth: 0,
  clientHeight: 0,
};

console.log('✅ Canvas polyfill applied');