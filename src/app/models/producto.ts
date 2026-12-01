
export interface Producto {
  id_producto: number;
  id_categoria: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  disponibilidad: boolean;
  disponible_para_venta?: boolean;
  fecha_creacion: string;
}

export interface Categoria {
  id_categoria: number;
  nombre: string;
}
