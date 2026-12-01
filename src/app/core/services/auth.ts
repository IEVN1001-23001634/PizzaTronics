import { Injectable, signal } from '@angular/core';
import { API_URL } from '../api';

export interface UsuarioSesion {
  id_empleado: number;
  id_rol: number;
  nombre: string;
  apellido_paterno: string;
  correo: string;
  rol: string;
  estado?: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  

private readonly API = `${API_URL}/auth`;


  private readonly usuarioActual = signal<UsuarioSesion | null>(null);

  readonly usuario = this.usuarioActual.asReadonly();

  async verificarSesion(): Promise<UsuarioSesion | null> {
    try {
      const respuesta = await fetch(`${this.API}/me`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
      });

      if (!respuesta.ok) {
        this.usuarioActual.set(null);
        return null;
      }

      const datos = await respuesta.json();

      if (!datos.authenticated || !datos.usuario) {
        this.usuarioActual.set(null);
        return null;
      }

      const usuario = datos.usuario as UsuarioSesion;

      this.usuarioActual.set(usuario);

      return usuario;
    } catch {
      this.usuarioActual.set(null);
      return null;
    }
  }

  async cerrarSesion(): Promise<boolean> {
    try {
      const respuesta = await fetch(`${this.API}/logout`, {
        method: 'POST',
        credentials: 'include'
      });

      if (!respuesta.ok) {
        return false;
      }

      this.usuarioActual.set(null);
      return true;
    } catch {
      return false;
    }
  }

  normalizarRol(rol: string): string {
    return rol
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  }


tienePermiso(roles: string[], usuario: UsuarioSesion | null): boolean {
  if (!usuario) {
    return false;
  }

  const rol = this.normalizarRol(usuario.rol);

  if (rol === 'super admin' || rol === 'superadmin') {
    return true;
  }

  return roles
    .map(rolPermitido => this.normalizarRol(rolPermitido))
    .includes(rol);
}

rutaInicial(usuario: UsuarioSesion): string {
  const rutas: Record<string, string> = {
    'super admin': '/admin',
    'superadmin': '/admin',
    'administrador': '/admin',
    'cajero': '/admin/pedidos',
    'cocinero': '/admin/cocina',
    'almacen': '/admin/inventario',
    'repartidor': '/admin/repartidor'
  };

  return rutas[this.normalizarRol(usuario.rol)] ?? '/login';
}

}
