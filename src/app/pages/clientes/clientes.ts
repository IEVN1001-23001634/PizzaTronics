
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Clientes } from '../../core/services/clientes';
import { Cliente, DatosCliente } from '../../models/cliente';
import { Chefsito } from '../../shared/chefsito/chefsito';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule, Chefsito],
  templateUrl: './clientes.html',
  styleUrl: './clientes.scss'
})
export class ClientesPage {
  readonly servicio = inject(Clientes);

  busqueda = signal('');
  filtroEstado = signal('todos');
  formularioVisible = signal(false);
  editando = signal<number | null>(null);
  eliminando = signal<number | null>(null);
  mensaje = signal('');
  error = signal('');
  guardando = signal(false);

  formulario: DatosCliente = this.formularioVacio();

  clientes = computed(() => {
    const texto = this.busqueda().toLocaleLowerCase('es').trim();
    const estado = this.filtroEstado();

    return this.servicio.clientes().filter(cliente => {
      const contenido = [
        cliente.nombre,
        cliente.apellido_paterno,
        cliente.apellido_materno,
        cliente.correo,
        cliente.telefono
      ].join(' ').toLocaleLowerCase('es');

      return contenido.includes(texto) &&
        (estado === 'todos' || cliente.estado === estado);
    });
  });

  total = computed(() => this.servicio.clientes().length);

  activos = computed(() =>
    this.servicio.clientes().filter(c => c.estado === 'activo').length
  );

  inactivos = computed(() =>
    this.servicio.clientes().filter(c => c.estado === 'inactivo').length
  );

  private formularioVacio(): DatosCliente {
    return {
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      correo: '',
      telefono: '',
      estado: 'activo',
      direccion: {
        calle: '',
        numero: '',
        colonia: '',
        ciudad: '',
        codigo_postal: '',
        referencia: ''
      }
    };
  }

  nombreCompleto(cliente: Cliente): string {
    return [
      cliente.nombre,
      cliente.apellido_paterno,
      cliente.apellido_materno
    ].filter(Boolean).join(' ');
  }

  nuevo(): void {
    this.formulario = this.formularioVacio();
    this.editando.set(null);
    this.eliminando.set(null);
    this.error.set('');
    this.formularioVisible.set(true);
  }

  editar(cliente: Cliente): void {
    this.formulario = {
      nombre: cliente.nombre,
      apellido_paterno: cliente.apellido_paterno,
      apellido_materno: cliente.apellido_materno,
      correo: cliente.correo,
      telefono: cliente.telefono,
      estado: cliente.estado,
      direccion: { ...cliente.direccion }
    };

    this.editando.set(cliente.id_usuario);
    this.error.set('');
    this.formularioVisible.set(true);
  }

  cerrar(): void {
    this.formularioVisible.set(false);
    this.error.set('');
  }

  async guardar(): Promise<void> {
    const datos: DatosCliente = {
      ...this.formulario,
      nombre: this.formulario.nombre.trim(),
      apellido_paterno: this.formulario.apellido_paterno.trim(),
      apellido_materno: this.formulario.apellido_materno.trim(),
      correo: this.formulario.correo.trim().toLowerCase(),
      telefono: this.formulario.telefono.trim(),
      direccion: { ...this.formulario.direccion }
    };

    if (!datos.nombre) {
      this.error.set('Ingresa el nombre del cliente.');
      return;
    }

    if (datos.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
      this.error.set('Ingresa un correo electrónico válido.');
      return;
    }

    if (!/^\+?[\d\s()-]{10,20}$/.test(datos.telefono)) {
      this.error.set('Ingresa un teléfono válido de al menos 10 dígitos.');
      return;
    }

    const id = this.editando();

    this.guardando.set(true);
    this.error.set('');

    try {
      if (id !== null) {
        await this.servicio.actualizar(id, datos);
        this.mensaje.set('Cliente actualizado correctamente.');
      } else {
        await this.servicio.crear(datos);
        this.mensaje.set('Cliente registrado correctamente.');
      }

      this.cerrar();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo guardar el cliente.');
    } finally {
      this.guardando.set(false);
    }
  }

  async cambiarEstado(id: number): Promise<void> {
    try {
      await this.servicio.cambiarEstado(id);
      this.mensaje.set('Estado del cliente actualizado.');
    } catch (error) {
      this.mensaje.set('');
      this.error.set(error instanceof Error ? error.message : 'No se pudo cambiar el estado.');
    }
  }

  confirmarEliminacion(id: number): void {
    this.eliminando.set(id);
  }

  async eliminar(id: number): Promise<void> {
    try {
      await this.servicio.eliminar(id);
      this.mensaje.set('Cliente eliminado correctamente.');
    } catch (error) {
      this.mensaje.set('');
      this.error.set(error instanceof Error ? error.message : 'No se pudo eliminar el cliente.');
    } finally {
      this.eliminando.set(null);
    }
  }
}
