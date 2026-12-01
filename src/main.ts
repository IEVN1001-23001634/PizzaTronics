import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { API_URL } from './app/core/api';

bootstrapApplication(App, appConfig).catch(err => console.error(err));

if (!isDevMode() && window.isSecureContext && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(reg => {
      const revisar = () => void reg.update().catch(() => {});
      window.setInterval(revisar, 60000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) revisar(); });
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state !== 'installed' || !navigator.serviceWorker.controller) return;
          const aviso = document.createElement('button');
          aviso.textContent = 'Nueva versión disponible. Pulsa cuando termines tu operación para actualizar.';
          aviso.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;z-index:2147483647;padding:12px;border:0;border-radius:12px;background:#4b145b;color:white;font:600 14px Arial;cursor:pointer';
          aviso.onclick = () => {
            navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
            reg.waiting?.postMessage('ACTIVATE');
          };
          document.body.appendChild(aviso);
        });
      });
    }).catch(err => console.warn('PWA:', err));
  });
}

const avisoRed = document.createElement('div');
avisoRed.setAttribute('role', 'status');
avisoRed.textContent = 'Sin conexión con PizzaTronics. No podrás registrar ni actualizar pedidos hasta recuperar la conexión.';
avisoRed.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;z-index:2147483646;background:#a12020;color:white;padding:10px;text-align:center;font:600 13px Arial';
document.body.appendChild(avisoRed);
let verificando = false;
async function comprobarConexion() {
  if (verificando) return;
  verificando = true;
  try {
    const respuesta = await fetch(`${API_URL}/health`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    avisoRed.style.display = respuesta.ok ? 'none' : 'block';
  } catch { avisoRed.style.display = 'block'; }
  finally { verificando = false; }
}
window.addEventListener('online', comprobarConexion);
window.addEventListener('offline', () => { avisoRed.style.display = 'block'; });
window.setInterval(comprobarConexion, 10000);
void comprobarConexion();
