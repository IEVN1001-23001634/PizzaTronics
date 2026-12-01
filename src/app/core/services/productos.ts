
import { Injectable, signal } from '@angular/core';
import { Categoria, Producto } from '../../models/producto';
import { API_URL } from '../api';

type DatosProducto = Omit<
  Producto,
  'id_producto' | 'fecha_creacion'
>;

@Injectable({
  providedIn: 'root'
})
export class Productos {
  private readonly apiUrl = API_URL;

  readonly categorias: Categoria[] = [
    { id_categoria: 1, nombre: 'Pizza' },
    { id_categoria: 2, nombre: 'Hamburguesa' },
    { id_categoria: 3, nombre: 'Hot Dog' },
    { id_categoria: 4, nombre: 'Sandwich' },
    { id_categoria: 5, nombre: 'Ensalada' },
    { id_categoria: 6, nombre: 'Bebida' }
  ];

  private readonly estado = signal<Producto[]>([]);

  readonly productos = this.estado.asReadonly();

  readonly cargando = signal(true);
  readonly error = signal('');

  constructor() {
    void this.cargarDatos();
  }

  private async solicitar<T>(
    ruta: string,
    opciones: RequestInit = {}
  ): Promise<T> {
    let respuesta: Response;

    try {
      respuesta = await fetch(`${this.apiUrl}${ruta}`, {
        ...opciones,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...opciones.headers
        }
      });
    } catch {
      throw new Error(
        'No se pudo conectar con Flask. Verifica que el backend esté funcionando.'
      );
    }

    if (!respuesta.ok) {
      const datos = await respuesta.json().catch(() => ({}));

      throw new Error(
        datos.error ?? `Error del servidor (${respuesta.status})`
      );
    }

    return respuesta.json() as Promise<T>;
  }

  async cargarDatos(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');

    try {
      const [categorias, productos] = await Promise.all([
        this.solicitar<Categoria[]>('/categorias'),
        this.solicitar<Producto[]>('/productos')
      ]);

      this.categorias.splice(
        0,
        this.categorias.length,
        ...categorias
      );

      this.estado.set(productos);
    } catch (error) {
      this.error.set(this.obtenerError(error));
    } finally {
      this.cargando.set(false);
    }
  }

  async crear(datos: DatosProducto): Promise<Producto> {
    const producto = await this.solicitar<Producto>(
      '/productos',
      {
        method: 'POST',
        body: JSON.stringify(datos)
      }
    );

    this.estado.update(productos => [
      ...productos,
      producto
    ]);

    return producto;
  }

  async actualizar(
    id: number,
    datos: Partial<Producto>
  ): Promise<void> {
    const producto = await this.solicitar<Producto>(
      `/productos/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(datos)
      }
    );

    this.estado.update(productos =>
      productos.map(actual =>
        actual.id_producto === id ? producto : actual
      )
    );
  }

  async eliminar(id: number): Promise<void> {
    await this.solicitar<{ success: boolean }>(
      `/productos/${id}`,
      {
        method: 'DELETE'
      }
    );

    this.estado.update(productos =>
      productos.filter(
        producto => producto.id_producto !== id
      )
    );
  }

  async cambiarDisponibilidad(id: number): Promise<void> {
    const producto = this.estado().find(
      p => p.id_producto === id
    );

    if (!producto) {
      throw new Error('Producto no encontrado.');
    }

    await this.actualizar(id, {
      disponibilidad: !producto.disponibilidad
    });
  }

  nombreCategoria(id: number): string {
    return this.categorias.find(
      categoria => categoria.id_categoria === id
    )?.nombre ?? 'Sin categoría';
  }

  obtenerError(error: unknown): string {
    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado.';
  }
}
