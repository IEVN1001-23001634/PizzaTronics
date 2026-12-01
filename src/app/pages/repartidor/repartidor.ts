import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { API_URL } from '../../core/api';

interface Entrega {
  id_pedido: number;
  folio: string;
  cliente_nombre: string;
  telefono: string | null;
  direccion_entrega: string | null;
  fecha: string;
  total: number;
  metodo_pago: 'efectivo' | 'tarjeta' | null;
  detalles: { nombre: string; cantidad: number }[];
}

@Component({
  selector: 'app-repartidor',
  standalone: true,
  template: `
    <section class="reparto">
      <header class="cabecera">
        <div>
          <span class="eyebrow">PIZZATRONICS / REPARTO</span>
          <h1>Entregas a domicilio</h1>
          <p>Pedidos preparados que están en camino a su destino.</p>
        </div>
        <button type="button" class="btn secundario" (click)="cargar()" [disabled]="cargando()">Actualizar</button>
      </header>
      <div class="resumen"><strong>{{ entregas().length }}</strong><span>Entregas pendientes</span></div>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <div class="tarjetas">
        @for (pedido of entregas(); track pedido.id_pedido) {
          <article class="tarjeta">
            <div class="fila"><strong class="folio">{{ pedido.folio }}</strong><span class="etiqueta">🛵 En camino</span></div>
            <h2>{{ pedido.cliente_nombre }}</h2>
            @if (pedido.telefono) { <p><strong>Teléfono:</strong> <a [href]="'tel:' + pedido.telefono">{{ pedido.telefono }}</a></p> }
            <p><strong>Dirección:</strong> {{ pedido.direccion_entrega || 'Dirección no registrada' }}</p>
            <div class="productos"><strong>Productos</strong>
              @for (producto of pedido.detalles; track $index) {
                <p>{{ producto.cantidad }} × {{ producto.nombre }}</p>
              }
            </div>
            <div class="pago" [class.efectivo]="pedido.metodo_pago === 'efectivo'">
              @if (pedido.metodo_pago === 'efectivo') {
                <span>💵 Efectivo · Monto a cobrar</span><strong>{{ moneda(pedido.total) }}</strong>
              } @else if (pedido.metodo_pago === 'tarjeta') {
                <span>💳 Método de pago: tarjeta</span><strong>Verificar cobro con caja</strong>
              } @else {
                <span>Forma de pago no registrada</span><strong>Confirmar con caja antes de cobrar</strong>
              }
            </div>
            <button type="button" class="btn principal" [disabled]="procesando() !== null" (click)="abrirConfirmacion(pedido)">
              {{ procesando() === pedido.id_pedido ? 'Confirmando...' : '✓ Marcar como entregado' }}
            </button>
          </article>
        } @empty {
          <div class="vacio">{{ cargando() ? 'Consultando entregas...' : 'No hay pedidos en camino.' }}</div>
        }
      </div>
      @if (pedidoConfirmar(); as pedido) {
        <div class="modal-fondo" (click)="cerrarConfirmacion()">
          <section class="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-entrega" (click)="$event.stopPropagation()">
            <div class="modal-icono">✓</div>
            <h2 id="titulo-entrega">Confirmar entrega</h2>
            <p>¿El pedido <strong>{{ pedido.folio }}</strong> fue entregado correctamente?</p>
            <p class="modal-cliente">{{ pedido.cliente_nombre }}</p>
            @if (pedido.metodo_pago === 'efectivo') {
              <p class="modal-cobro">Monto en efectivo: <strong>{{ moneda(pedido.total) }}</strong></p>
              <label class="modal-check">
                <input type="checkbox" [checked]="cobroVerificado()" (change)="cobroVerificado.set(!cobroVerificado())" />
                Confirmo que recibí el pago en efectivo
              </label>
            } @else if (pedido.metodo_pago !== 'tarjeta') {
              <p class="modal-cobro">Verifica la forma de pago con caja antes de continuar.</p>
              <label class="modal-check">
                <input type="checkbox" [checked]="cobroVerificado()" (change)="cobroVerificado.set(!cobroVerificado())" />
                Confirmo que verifiqué el pago con caja
              </label>
            }
            <div class="modal-acciones">
              <button type="button" class="btn secundario" (click)="cerrarConfirmacion()" [disabled]="procesando() !== null">Volver</button>
              <button type="button" class="btn principal" (click)="confirmar(pedido)" [disabled]="procesando() !== null || (pedido.metodo_pago !== 'tarjeta' && !cobroVerificado())">
                {{ procesando() === pedido.id_pedido ? 'Confirmando...' : 'Sí, marcar como entregado' }}
              </button>
            </div>
          </section>
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display: block; }
    * { box-sizing: border-box; }
    .reparto { color: #321839; font-family: 'Baloo 2', Arial, sans-serif; }
    .cabecera { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 28px; }
    .eyebrow { color: #e84f18; font-weight: 800; letter-spacing: 2px; font-size: 12px; }
    h1 { color: #4b145b; font-size: clamp(28px,4vw,44px); margin: 8px 0; }
    h2 { color: #4b145b; margin: 12px 0; }
    p { margin: 7px 0; overflow-wrap: anywhere; }
    .resumen { display: flex; gap: 12px; align-items: center; padding: 15px 20px; background: #fff2da; border-radius: 16px; margin-bottom: 22px; }
    .resumen strong { font-size: 32px; color: #4b145b; }
    .tarjetas { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,360px),1fr)); gap: 20px; }
    .tarjeta { border: 1px solid #ead9c4; background: #fff; border-radius: 22px; padding: 23px; box-shadow: 0 6px 25px #3814320b; }
    .fila { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; }
    .folio { color: #4b145b; }
    .etiqueta { padding: 5px 12px; border-radius: 999px; background: #fff0d5; color: #8c4b00; }
    .productos { border-top: 1px solid #eee; border-bottom: 1px solid #eee; margin: 17px 0; padding: 12px 0; }
    .pago { display: grid; gap: 6px; background: #f4eff7; border-radius: 13px; padding: 15px; color: #4b145b; margin-bottom: 16px; }
    .pago.efectivo { background: #e9f6ec; color: #126338; }
    .pago strong { font-size: 20px; }
    .btn { border: none; cursor: pointer; border-radius: 12px; padding: 12px 18px; font: inherit; font-weight: 800; }
    .principal { width: 100%; background: #4b145b; color: #fff; }
    .secundario { color: #4b145b; background: #f3e6f5; }
    .btn:disabled { opacity: .55; cursor: wait; }
    .error { color: #b12028; padding: 12px; background: #fff0ef; border-radius: 12px; }
    .vacio { background: #fff; border-radius: 20px; padding: 32px; text-align: center; border: 1px solid #ead9c4; }
    .modal-fondo { position: fixed; inset: 0; z-index: 2500; background: rgba(26, 12, 34, .62); display: grid; place-items: center; padding: 16px; }
    .modal { background: #fffdfa; width: min(100%, 480px); max-height: 90dvh; overflow: auto; border-radius: 24px; border: 1px solid #ead9c4; box-shadow: 0 24px 70px #19082440; padding: 30px; text-align: center; }
    .modal-icono { margin: 0 auto 10px; border-radius: 50%; width: 58px; height: 58px; display: grid; place-items: center; background: #e9f6ec; color: #126338; font-size: 32px; }
    .modal h2 { margin: 4px 0 12px; }
    .modal p { line-height: 1.5; }
    .modal-cliente { font-weight: 800; color: #4b145b; }
    .modal-cobro { background: #fff2da; padding: 12px; border-radius: 12px; }
    .modal-check { display: flex; align-items: flex-start; gap: 10px; text-align: left; padding: 12px 3px; font-weight: 700; line-height: 1.35; cursor: pointer; }
    .modal-check input { width: 18px; height: 18px; accent-color: #4b145b; flex-shrink: 0; }
    .modal-acciones { display: flex; gap: 10px; margin-top: 20px; }
    .modal-acciones .btn { flex: 1; }
    @media(max-width: 520px) { .modal { padding: 20px; } .modal-acciones { flex-direction: column; } }
    @media(max-width:700px) { .cabecera { flex-direction: column; align-items: flex-start; } }
  `]
})
export class RepartidorPage implements OnInit, OnDestroy {
  readonly entregas = signal<Entrega[]>([]);
  readonly cargando = signal(false);
  readonly procesando = signal<number | null>(null);
  readonly error = signal('');
  readonly pedidoConfirmar = signal<Entrega | null>(null);
  readonly cobroVerificado = signal(false);
  private intervalo: ReturnType<typeof setInterval> | undefined;

  ngOnInit(): void {
    void this.cargar();
    this.intervalo = setInterval(() => { if (!this.procesando()) void this.cargar(); }, 5000);
  }
  ngOnDestroy(): void { if (this.intervalo) clearInterval(this.intervalo); }

  async cargar(): Promise<void> {
    if (this.cargando()) return;
    this.cargando.set(true);
    try {
      const respuesta = await fetch(`${API_URL}/repartidor/entregas`, { credentials: 'include', cache: 'no-store' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar las entregas.');
      this.entregas.set(datos as Entrega[]);
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error de conexión.');
    } finally {
      this.cargando.set(false);
    }
  }

  abrirConfirmacion(pedido: Entrega): void {
    if (this.procesando()) return;
    this.cobroVerificado.set(false);
    this.pedidoConfirmar.set(pedido);
  }

  cerrarConfirmacion(): void {
    if (this.procesando()) return;
    this.pedidoConfirmar.set(null);
    this.cobroVerificado.set(false);
  }

  async confirmar(pedido: Entrega): Promise<void> {
    if (this.procesando() || this.pedidoConfirmar()?.id_pedido !== pedido.id_pedido) return;
    if (pedido.metodo_pago !== 'tarjeta' && !this.cobroVerificado()) return;
    this.procesando.set(pedido.id_pedido);
    try {
      const respuesta = await fetch(`${API_URL}/repartidor/entregas/${pedido.id_pedido}/entregar`, { method: 'PATCH', credentials: 'include' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo confirmar la entrega.');
      this.entregas.update(lista => lista.filter(item => item.id_pedido !== pedido.id_pedido));
      this.pedidoConfirmar.set(null);
      this.cobroVerificado.set(false);
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error al actualizar el pedido.');
    } finally {
      this.procesando.set(null);
    }
  }

  moneda(valor: number): string {
    return valor.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
