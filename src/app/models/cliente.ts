
export interface DireccionCliente {
  calle: string;
  numero: string;
  colonia: string;
  ciudad: string;
  codigo_postal: string;
  referencia: string;
}

export interface Cliente {
  id_usuario: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  correo: string;
  telefono: string;
  estado: 'activo' | 'inactivo';
  fecha_registro: string;
  direccion: DireccionCliente;
}

export type DatosCliente = Omit<
  Cliente,
  'id_usuario' | 'fecha_registro'
>;
