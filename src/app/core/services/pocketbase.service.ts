import { Injectable, signal, computed } from '@angular/core';
import PocketBase, { RecordModel } from 'pocketbase';
import { environment } from '../../../environments/environment';
import { HifaUser, Producto, Productor, BlogPost } from '../models/models';
import {
  MOCK_PRODUCTOS,
  MOCK_PRODUCTORES,
  MOCK_BLOG_POSTS,
  mockListResponse,
} from '../mocks/mock-data';

@Injectable({ providedIn: 'root' })
export class PocketBaseService {
  readonly pb = new PocketBase(environment.pocketBaseUrl);

  // ─── Estado de autenticación como signals ────────────────────────────────
  readonly currentUser = signal<(RecordModel & HifaUser) | null>(
    this.pb.authStore.model as (RecordModel & HifaUser) | null
  );
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isAdmin = computed(() => this.currentUser()?.['role'] === 'admin');
  readonly isProductor = computed(() =>
    this.currentUser()?.['role'] === 'productor' || this.currentUser()?.['role'] === 'admin'
  );

  constructor() {
    // Mantiene el signal sincronizado cuando el token cambia/expira
    this.pb.authStore.onChange(() => {
      this.currentUser.set(this.pb.authStore.model as (RecordModel & HifaUser) | null);
    });
  }

  // ─── Autenticación ───────────────────────────────────────────────────────

  async login(email: string, password: string) {
    const auth = await this.pb.collection('users').authWithPassword(email, password);
    this.currentUser.set(this.pb.authStore.model as (RecordModel & HifaUser) | null);
    return auth;
  }

  async register(email: string, password: string, nombre: string) {
    const record = await this.pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      nombre,
      role: 'productor',
    });
    await this.login(email, password);
    return record;
  }

  logout() {
    this.pb.authStore.clear();
    this.currentUser.set(null);
  }

  // ─── Productos ───────────────────────────────────────────────────────────

  async getProductos(opts: {
    filter?: string;
    page?: number;
    perPage?: number;
    sort?: string;
  } = {}) {
    try {
      return await this.pb.collection('productos').getList<Producto>(
        opts.page ?? 1,
        opts.perPage ?? 24,
        {
          filter:  opts.filter ?? 'is_approved = true',
          expand:  'productor',
          sort:    opts.sort ?? '-created',
        }
      );
    } catch {
      // PocketBase no disponible: devuelve mock
      let items = MOCK_PRODUCTOS;
      if (opts.filter === '') items = MOCK_PRODUCTOS; // admin: todos
      return mockListResponse(items);
    }
  }

  async getProducto(id: string) {
    try {
      return await this.pb.collection('productos').getOne<Producto>(id, {
        expand: 'productor',
      });
    } catch {
      const found = MOCK_PRODUCTOS.find(p => p.id === id);
      if (!found) throw new Error('Producto no encontrado');
      return found;
    }
  }

  async getMisProductos() {
    const userId = this.currentUser()?.id;
    if (!userId) throw new Error('No autenticado');
    try {
      return await this.pb.collection('productos').getList<Producto>(1, 50, {
        filter: `productor.user = '${userId}'`,
        sort:   '-created',
      });
    } catch {
      return mockListResponse<Producto>([]);
    }
  }

  async crearProducto(data: FormData) {
    return this.pb.collection('productos').create<Producto>(data);
  }

  async actualizarProducto(id: string, data: FormData | Record<string, unknown>) {
    return this.pb.collection('productos').update<Producto>(id, data);
  }

  async eliminarProducto(id: string) {
    return this.pb.collection('productos').delete(id);
  }

  // ─── Productores ─────────────────────────────────────────────────────────

  async getProductores(filter?: string) {
    try {
      return await this.pb.collection('productores').getList<Productor>(1, 50, {
        filter: filter ?? 'is_approved = true',
        sort:   'nombre',
      });
    } catch {
      const items = filter === ''
        ? MOCK_PRODUCTORES
        : MOCK_PRODUCTORES.filter(p => p.is_approved);
      return mockListResponse(items);
    }
  }

  async getProductor(id: string) {
    try {
      return await this.pb.collection('productores').getOne<Productor>(id);
    } catch {
      const found = MOCK_PRODUCTORES.find(p => p.id === id);
      if (!found) throw new Error('Productor no encontrado');
      return found;
    }
  }

  async getProductosByProductor(productorId: string) {
    try {
      return await this.pb.collection('productos').getList<Producto>(1, 50, {
        filter: `productor = '${productorId}' && is_approved = true`,
        sort:   '-created',
      });
    } catch {
      const items = MOCK_PRODUCTOS.filter(p => p.productor === productorId);
      return mockListResponse(items);
    }
  }

  async getMiPerfilProductor() {
    const userId = this.currentUser()?.id;
    if (!userId) throw new Error('No autenticado');
    const results = await this.pb.collection('productores').getList<Productor>(1, 1, {
      filter: `user = '${userId}'`,
    });
    return results.items[0] ?? null;
  }

  async upsertPerfilProductor(id: string | null, data: FormData | Record<string, unknown>) {
    if (id) {
      return this.pb.collection('productores').update<Productor>(id, data);
    }
    return this.pb.collection('productores').create<Productor>(data);
  }

  // ─── Blog ────────────────────────────────────────────────────────────────

  async getBlogPosts(categoria?: 'consumidor' | 'fungicultor', limit = 20) {
    try {
      const filter = categoria ? `categoria = '${categoria}'` : '';
      return await this.pb.collection('blog_posts').getList<BlogPost>(1, limit, {
        filter,
        sort: '-created',
      });
    } catch {
      const items = categoria
        ? MOCK_BLOG_POSTS.filter(p => p.categoria === categoria)
        : MOCK_BLOG_POSTS;
      return mockListResponse(items.slice(0, limit));
    }
  }

  async getBlogPost(id: string) {
    try {
      return await this.pb.collection('blog_posts').getOne<BlogPost>(id);
    } catch {
      const found = MOCK_BLOG_POSTS.find(p => p.id === id);
      if (!found) throw new Error('Post no encontrado');
      return found;
    }
  }

  async crearBlogPost(data: Record<string, unknown>) {
    return this.pb.collection('blog_posts').create<BlogPost>(data);
  }

  async eliminarBlogPost(id: string) {
    return this.pb.collection('blog_posts').delete(id);
  }

  // ─── SuperAdmin: aprobar/rechazar ────────────────────────────────────────

  /**
   * Cambia el flag is_approved en productores o productos.
   * Solo el SuperAdmin debe llamar este método (protegido por guard en la ruta).
   */
  async setApproved(
    collection: 'productores' | 'productos',
    id: string,
    approved: boolean
  ) {
    return this.pb.collection(collection).update(id, { is_approved: approved });
  }

  // ─── Métricas globales (SuperAdmin) ──────────────────────────────────────

  async getMetricas() {
    try {
      const [productos, productores, posts] = await Promise.all([
        this.pb.collection('productos').getList(1, 1, { fields: 'id' }),
        this.pb.collection('productores').getList(1, 1, { fields: 'id' }),
        this.pb.collection('blog_posts').getList(1, 1, { fields: 'id' }),
      ]);
      const pendientes = await this.pb.collection('productores').getList(1, 1, {
        filter: 'is_approved = false',
        fields: 'id',
      });
      return {
        totalProductos:      productos.totalItems,
        totalProductores:    productores.totalItems,
        totalPosts:          posts.totalItems,
        pendientesAprobacion: pendientes.totalItems,
      };
    } catch {
      return {
        totalProductos:      MOCK_PRODUCTOS.length,
        totalProductores:    MOCK_PRODUCTORES.length,
        totalPosts:          MOCK_BLOG_POSTS.length,
        pendientesAprobacion: 0,
      };
    }
  }

  // ─── Helper: URL de archivo ──────────────────────────────────────────────

  getFileUrl(collection: string, recordId: string, filename: string): string {
    if (!filename) return `https://picsum.photos/seed/${recordId}/600/400`;
    return this.pb.files.getUrl({ collectionId: collection, id: recordId } as RecordModel, filename);
  }
}
