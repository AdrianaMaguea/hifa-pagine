// ─── Colecciones PocketBase ──────────────────────────────────────────────────

export interface Producto {
  id:          string;
  nombre:      string;
  descripcion: string;
  precio:      number;
  unidad:      'kg' | 'lb' | 'unidad' | 'bandeja';
  stock:       number;
  categoria:   CategoriaProducto;
  uso?:        UsoProducto;
  imagen:      string;
  imagenes:    string[];
  is_approved: boolean;
  productor:   string; // ID relación
  expand?:     { productor?: Productor };
  created:     string;
  updated:     string;
}

export type CapacidadProduccion = 'pequeño' | 'mediano' | 'grande';

export const CAPACIDADES: { value: CapacidadProduccion; label: string; desc: string }[] = [
  { value: 'pequeño',  label: 'Pequeño',  desc: '< 50 kg/mes'    },
  { value: 'mediano',  label: 'Mediano',  desc: '50–200 kg/mes'  },
  { value: 'grande',   label: 'Grande',   desc: '> 200 kg/mes'   },
];

export interface Productor {
  id:           string;
  nombre:       string;
  descripcion:  string;
  telefono:     string;
  whatsapp:     string;
  departamento: string;
  municipio:    string;
  avatar:       string;
  is_approved:  boolean;
  user:         string;
  variedades?:  CategoriaProducto[];
  capacidad?:   CapacidadProduccion;
  created:      string;
  updated:      string;
}

export interface BlogPost {
  id:        string;
  titulo:    string;
  contenido: string;
  categoria: 'consumidor' | 'fungicultor';
  imagen:    string;
  extracto:  string;
  autor:     string;
  created:   string;
  updated:   string;
}

export interface HifaUser {
  id:       string;
  email:    string;
  nombre:   string;
  role:     'admin' | 'productor' | 'usuario';
  avatar:   string;
  verified: boolean;
}

// ─── Tipos de UI ─────────────────────────────────────────────────────────────

export type CategoriaProducto =
  | 'orellana_blanca'
  | 'orellana_rosada'
  | 'orellana_gris'
  | 'orellana_amarilla'
  | 'shiitake'
  | 'otro';

export type UsoProducto =
  | 'comestible'
  | 'deshidratado'
  | 'medicinal'
  | 'cosmetico'
  | 'suplemento'
  | 'sustrato';

export const USOS: { value: UsoProducto; label: string }[] = [
  { value: 'comestible',  label: 'Comestible'  },
  { value: 'deshidratado', label: 'Deshidratado' },
  { value: 'medicinal',   label: 'Medicinal'   },
  { value: 'cosmetico',   label: 'Cosmético'   },
  { value: 'suplemento',  label: 'Suplemento'  },
  { value: 'sustrato',    label: 'Sustrato / Micelio' },
];

export const CATEGORIAS: { value: CategoriaProducto; label: string }[] = [
  { value: 'orellana_blanca',  label: 'Orellana Blanca'  },
  { value: 'orellana_rosada',  label: 'Orellana Rosada'  },
  { value: 'orellana_gris',    label: 'Orellana Gris'    },
  { value: 'orellana_amarilla', label: 'Orellana Amarilla' },
  { value: 'shiitake',         label: 'Shiitake'          },
  { value: 'otro',             label: 'Otro'              },
];

export const DEPARTAMENTOS = [
  'Antioquia', 'Bogotá D.C.', 'Valle del Cauca', 'Cundinamarca',
  'Santander', 'Boyacá', 'Nariño', 'Cauca', 'Risaralda', 'Caldas',
  'Quindío', 'Tolima', 'Huila', 'Meta', 'Córdoba',
];

// URL helper para imágenes de PocketBase
export function getImageUrl(baseUrl: string, collection: string, id: string, filename: string): string {
  if (!filename) return `https://picsum.photos/seed/${id}/600/400`;
  return `${baseUrl}/api/files/${collection}/${id}/${filename}`;
}
