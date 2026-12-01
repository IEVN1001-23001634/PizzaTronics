
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Productos } from '../../core/services/productos';
import { Producto } from '../../models/producto';
import { Chefsito } from '../../shared/chefsito/chefsito';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, Chefsito],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class ProductosPage {
  readonly servicio = inject(Productos);

  busqueda = signal('');
  categoria = signal(0);
  formularioVisible = signal(false);
  editando = signal<number | null>(null);
  eliminando = signal<number | null>(null);
  mensaje = signal('');
  procesando = signal(false);

  formulario = this.formularioVacio();

  productos = computed(() => {
    const texto = this.busqueda().toLocaleLowerCase('es').trim();
    const categoria = this.categoria();

    return this.servicio.productos().filter(producto => {
      const coincideTexto =
        producto.nombre.toLocaleLowerCase('es').includes(texto) ||
        producto.descripcion.toLocaleLowerCase('es').includes(texto);

      const coincideCategoria =
        categoria === 0 || producto.id_categoria === categoria;

      return coincideTexto && coincideCategoria;
    });
  });

  total = computed(() => this.servicio.productos().length);

  disponibles = computed(() =>
    this.servicio.productos().filter(
      producto => producto.disponibilidad
    ).length
  );

  noDisponibles = computed(() =>
    this.servicio.productos().filter(
      producto => !producto.disponibilidad
    ).length
  );

  private formularioVacio() {
    return {
      nombre: '',
      descripcion: '',
      id_categoria: 1,
      precio: 0,
      imagen: '',
      disponibilidad: true
    };
  }

  nuevo(): void {
    if (this.procesando() || this.servicio.cargando()) {
      return;
    }

    this.formulario = this.formularioVacio();
    this.editando.set(null);
    this.eliminando.set(null);
    this.mensaje.set('');
    this.formularioVisible.set(true);
  }

  editar(producto: Producto): void {
    if (this.procesando()) {
      return;
    }

    this.formulario = {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      id_categoria: producto.id_categoria,
      precio: producto.precio,
      imagen: producto.imagen,
      disponibilidad: producto.disponibilidad
    };

    this.editando.set(producto.id_producto);
    this.eliminando.set(null);
    this.mensaje.set('');
    this.formularioVisible.set(true);
  }

  cerrarFormulario(): void {
    if (!this.procesando()) {
      this.formularioVisible.set(false);
      this.mensaje.set('');
    }
  }

  async guardar(): Promise<void> {
    if (this.procesando()) {
      return;
    }

    const nombre = this.formulario.nombre.trim();
    const descripcion = this.formulario.descripcion.trim();
    const precio = Number(this.formulario.precio);

    if (!nombre || !Number.isFinite(precio) || precio <= 0) {
      this.mensaje.set(
        'Ingresa un nombre y un precio mayor a cero.'
      );
      return;
    }

    if (!this.servicio.categorias.some(
      c => c.id_categoria === Number(this.formulario.id_categoria)
    )) {
      this.mensaje.set('Selecciona una categoría válida.');
      return;
    }

    const datos = {
      ...this.formulario,
      nombre,
      descripcion,
      precio,
      id_categoria: Number(this.formulario.id_categoria)
    };

    const id = this.editando();

    this.procesando.set(true);
    this.mensaje.set('');

    try {
      if (id !== null) {
        await this.servicio.actualizar(id, datos);
      } else {
        await this.servicio.crear(datos);
      }

      this.formularioVisible.set(false);

      this.mensaje.set(
        id !== null
          ? 'Producto actualizado correctamente.'
          : 'Producto registrado correctamente.'
      );
    } catch (error) {
      this.mensaje.set(this.servicio.obtenerError(error));
    } finally {
      this.procesando.set(false);
    }
  }

  confirmarEliminacion(id: number): void {
    if (!this.procesando()) {
      this.eliminando.set(id);
    }
  }

  cancelarEliminacion(): void {
    if (!this.procesando()) {
      this.eliminando.set(null);
    }
  }

  async eliminar(id: number): Promise<void> {
    if (this.procesando()) {
      return;
    }

    this.procesando.set(true);
    this.mensaje.set('');

    try {
      await this.servicio.eliminar(id);

      this.eliminando.set(null);
      this.mensaje.set('Producto eliminado correctamente.');
    } catch (error) {
      this.eliminando.set(null);
      this.mensaje.set(this.servicio.obtenerError(error));
    } finally {
      this.procesando.set(false);
    }
  }

  async cambiarDisponibilidad(id: number): Promise<void> {
    if (this.procesando()) {
      return;
    }

    this.procesando.set(true);
    this.mensaje.set('');

    try {
      await this.servicio.cambiarDisponibilidad(id);

      this.mensaje.set(
        'Disponibilidad actualizada correctamente.'
      );
    } catch (error) {
      this.mensaje.set(this.servicio.obtenerError(error));
    } finally {
      this.procesando.set(false);
    }
  }
}
