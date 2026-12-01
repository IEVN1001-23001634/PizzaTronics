export type EstadoPedido =
  | 'pendiente'
  | 'aceptado'
  | 'en_preparacion'
  | 'listo'
  | 'en_reparto'
  | 'entregado'
  | 'cancelado';

export type CanalPedido = 'sucursal' | 'domicilio';

export interface DetallePedido {
  id_producto: number;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface HistorialPedido {
  estado_anterior: EstadoPedido | null;
  estado_nuevo: EstadoPedido;
  fecha: string;
}

export interface Pedido {
  id_pedido: number;
  folio: string;
  id_usuario: number | null;
  cliente_nombre: string;
  direccion_entrega: string | null;
  fecha: string;
  canal: CanalPedido;
  estado: EstadoPedido;
  estado_pago: 'pendiente';
  solicitud_estado?: 'pendiente' | 'aprobada' | 'rechazada' | null;
  solicitud_motivo?: string;
  solicitud_respuesta?: string;
  solicitud_destino?: 'cocina' | 'cliente';
  motivo_cancelacion?: string | null;
  cancelado_por?: number | null;
  subtotal: number;
  iva: number;
  porcentaje_iva: number;
  total: number;
  detalles: DetallePedido[];
  historial: HistorialPedido[];
}

export type NuevoPedido = Pick<
  Pedido,
  | 'id_usuario'
  | 'cliente_nombre'
  | 'direccion_entrega'
  | 'canal'
  | 'subtotal'
  | 'iva'
  | 'porcentaje_iva'
  | 'total'
  | 'detalles'
>;

export interface ItemCarrito {
  id_producto: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

