// Tipos de datos que devuelve la API de SELMAG

export interface Producto {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  precio_anterior: number | null;
  stock: number;
  a_pedido_dias: number | null;
  mas_vendido: boolean;
  categoria: string;
  categoria_slug: string;
  marca: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  productos: number;
}

export interface Health {
  api: string;
  db: string;
  version?: string;
  postgres?: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  rol: 'CLIENTE' | 'ADMIN';
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export type MetodoEntrega = 'RECOJO' | 'LIMA' | 'PROVINCIA';
export type Comprobante = 'BOLETA' | 'FACTURA';
export type EstadoPedido = 'PENDIENTE' | 'PREPARANDO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';

export interface ItemCarrito {
  sku: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface LineaCotizada {
  sku: string;
  nombre: string;
  precio: number;
  cantidad: number;
  descuento_pct: number;
  importe: number;
}

export interface Cotizacion {
  lineas: LineaCotizada[];
  subtotal: number;
  costo_envio: number;
  total: number;
}

export interface ItemPedido {
  sku: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  descuento_pct: number;
}

export interface Pedido {
  id: number;
  estado: EstadoPedido;
  metodo_entrega: MetodoEntrega;
  comprobante: Comprobante;
  direccion: string | null;
  ruc: string | null;
  razon_social: string | null;
  subtotal: number | null;
  costo_envio: number;
  total: number;
  creado_en: string;
  cliente: string;
  cliente_email: string;
  items: ItemPedido[];
}

export interface NuevoPedido {
  items: { sku: string; cantidad: number }[];
  metodo_entrega: MetodoEntrega;
  comprobante: Comprobante;
  direccion?: string;
  ruc?: string;
  razon_social?: string;
}

export interface Resumen {
  pedidos: number;
  por_atender: number;
  ventas: number;
  clientes: number;
  sin_stock: number;
}

export interface ItemKit {
  sku: string;
  nombre: string;
  precio: number;
  stock: number;
  a_pedido_dias: number | null;
  cantidad: number;
  uso: string;
}

export interface Kit {
  id: string;
  nombre: string;
  descripcion: string;
  items: ItemKit[];
  total: number;
}

export const ESTADOS: EstadoPedido[] = ['PENDIENTE', 'PREPARANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];

export const NOMBRE_ENTREGA: Record<MetodoEntrega, string> = {
  RECOJO: 'Recojo en tienda',
  LIMA: 'Envío a Lima',
  PROVINCIA: 'Envío a provincia',
};
