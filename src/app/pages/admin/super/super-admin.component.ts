import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PocketBaseService } from '../../../core/services/pocketbase.service';
import { Producto, Productor } from '../../../core/models/models';

type AdminTab = 'metricas' | 'productores' | 'productos' | 'blog';

@Component({
  selector: 'app-super-admin',
  standalone: true,
  imports: [RouterLink, FormsModule, DecimalPipe],
  template: `
    <div class="min-h-[100dvh] bg-hifa-navy flex">

      <!-- Sidebar -->
      <aside class="hidden lg:flex flex-col w-60 bg-hifa-indigo shrink-0 pt-24 pb-8">
        <div class="px-5 mb-8">
          <img src="assets/logotipo-white.png" alt="HIFA" class="h-8 w-auto" />
          <p class="text-white/40 text-xs mt-2">Panel SuperAdmin</p>
        </div>

        <nav class="flex-1 px-3 space-y-0.5">
          @for (item of sidebarItems; track item.tab) {
            <button
              (click)="tabActivo.set(item.tab)"
              class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 text-left"
              [class]="tabActivo() === item.tab
                ? 'bg-white/12 text-white font-medium'
                : 'text-white/50 hover:bg-white/6 hover:text-white/80'"
            >
              <span class="text-base">{{ item.icon }}</span>
              {{ item.label }}
            </button>
          }
        </nav>

        <div class="px-5 mt-auto">
          <button
            (click)="logout()"
            class="w-full text-left text-xs text-white/40 hover:text-white/60 transition-colors duration-200"
          >
            Cerrar sesion
          </button>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 min-w-0 overflow-auto">

        <!-- Top bar -->
        <div class="sticky top-0 z-10 bg-hifa-navy/90 backdrop-blur-md border-b border-white/5 px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 class="text-white font-medium text-base">
            {{ getSidebarLabel() }}
          </h1>
          <div class="flex items-center gap-3">
            <span class="text-white/40 text-xs">{{ pbSvc.currentUser()?.['email'] }}</span>
          </div>
        </div>

        <div class="px-6 lg:px-8 py-8">

          <!-- ── Metricas tab ─────────────────────────────────────────── -->
          @if (tabActivo() === 'metricas') {
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              @for (m of metricCards(); track m.label) {
                <div class="rounded-2xl bg-white/5 border border-white/8 p-5">
                  <p class="text-white/40 text-xs font-medium tracking-widest uppercase mb-2">{{ m.label }}</p>
                  <p class="font-display font-bold text-white text-3xl">{{ m.value }}</p>
                  <p class="text-white/40 text-xs mt-1">{{ m.sub }}</p>
                </div>
              }
            </div>

            <!-- Quick actions -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-white/5 border border-white/8 p-6">
                <h3 class="text-white font-medium mb-1">Productores pendientes</h3>
                <p class="text-white/40 text-sm mb-4">{{ metricas()?.pendientesAprobacion ?? 0 }} cuentas esperando aprobacion</p>
                <button (click)="tabActivo.set('productores')" class="btn-primary text-sm px-5 py-2">
                  Revisar ahora
                </button>
              </div>
              <div class="rounded-2xl bg-white/5 border border-white/8 p-6">
                <h3 class="text-white font-medium mb-1">Gestion del blog</h3>
                <p class="text-white/40 text-sm mb-4">Publica articulos para consumidores y fungicultores</p>
                <button (click)="tabActivo.set('blog')" class="btn-outline border-white/20 text-white hover:bg-white hover:text-hifa-indigo text-sm px-5 py-2">
                  Ir al blog
                </button>
              </div>
            </div>
          }

          <!-- ── Productores tab ──────────────────────────────────────── -->
          @if (tabActivo() === 'productores') {
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-white font-display font-semibold text-2xl">Gestionar productores</h2>
              <div class="flex gap-3">
                <button
                  (click)="filtroAprobacion.set('todos')"
                  class="text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                  [class]="filtroAprobacion() === 'todos'
                    ? 'bg-white text-hifa-indigo border-white'
                    : 'border-white/20 text-white/60 hover:border-white/40'"
                >Todos</button>
                <button
                  (click)="filtroAprobacion.set('pendientes')"
                  class="text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                  [class]="filtroAprobacion() === 'pendientes'
                    ? 'bg-hifa-gold text-hifa-indigo border-hifa-gold'
                    : 'border-white/20 text-white/60 hover:border-white/40'"
                >Pendientes</button>
              </div>
            </div>

            @if (loadingProductores()) {
              <div class="space-y-3">
                @for (_ of [1,2,3]; track $index) {
                  <div class="h-16 rounded-xl bg-white/5 skeleton"></div>
                }
              </div>
            } @else {
              <div class="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
                <table class="w-full text-sm">
                  <thead>
                    <tr class="border-b border-white/8">
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase">Productor</th>
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase hidden md:table-cell">Departamento</th>
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase">Estado</th>
                      <th class="px-5 py-3.5"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-white/5">
                    @for (p of productoresFiltrados(); track p.id) {
                      <tr class="hover:bg-white/3 transition-colors duration-150">
                        <td class="px-5 py-4">
                          <p class="text-white font-medium">{{ p.nombre }}</p>
                          <p class="text-white/40 text-xs">{{ p.municipio }}</p>
                        </td>
                        <td class="px-5 py-4 text-white/60 hidden md:table-cell">{{ p.departamento }}</td>
                        <td class="px-5 py-4">
                          <span
                            class="text-xs px-2.5 py-1 rounded-full font-medium"
                            [class]="p.is_approved
                              ? 'bg-green-500/15 text-green-400'
                              : 'bg-hifa-gold/20 text-hifa-gold'"
                          >
                            {{ p.is_approved ? 'Aprobado' : 'Pendiente' }}
                          </span>
                        </td>
                        <td class="px-5 py-4">
                          <div class="flex gap-2 justify-end">
                            @if (!p.is_approved) {
                              <button
                                (click)="aprobar('productores', p.id, true)"
                                class="text-xs px-3 py-1.5 rounded-lg bg-green-500/15 text-green-400 hover:bg-green-500/25 transition-colors duration-200 active:scale-[0.97]"
                              >Aprobar</button>
                            } @else {
                              <button
                                (click)="aprobar('productores', p.id, false)"
                                class="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors duration-200 active:scale-[0.97]"
                              >Revocar</button>
                            }
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          }

          <!-- ── Productos tab ────────────────────────────────────────── -->
          @if (tabActivo() === 'productos') {
            <div class="mb-6">
              <h2 class="text-white font-display font-semibold text-2xl">Moderar productos</h2>
              <p class="text-white/40 text-sm mt-1">Aprueba o rechaza productos antes de que aparezcan en el catalogo.</p>
            </div>

            @if (loadingProductosAdmin()) {
              <div class="space-y-3">
                @for (_ of [1,2,3,4]; track $index) {
                  <div class="h-16 rounded-xl bg-white/5 skeleton"></div>
                }
              </div>
            } @else {
              <div class="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
                <table class="w-full text-sm">
                  <thead>
                    <tr class="border-b border-white/8">
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase">Producto</th>
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase hidden md:table-cell">Precio</th>
                      <th class="text-left px-5 py-3.5 text-white/40 text-xs font-medium tracking-widest uppercase">Estado</th>
                      <th class="px-5 py-3.5"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-white/5">
                    @for (p of productosAdmin(); track p.id) {
                      <tr class="hover:bg-white/3 transition-colors duration-150">
                        <td class="px-5 py-4">
                          <p class="text-white font-medium">{{ p.nombre }}</p>
                          <p class="text-white/40 text-xs">{{ p.categoria }}</p>
                        </td>
                        <td class="px-5 py-4 text-white/60 hidden md:table-cell font-display font-semibold">
                          $ {{ p.precio | number:'1.0-0' }}/{{ p.unidad }}
                        </td>
                        <td class="px-5 py-4">
                          <span
                            class="text-xs px-2.5 py-1 rounded-full font-medium"
                            [class]="p.is_approved
                              ? 'bg-green-500/15 text-green-400'
                              : 'bg-hifa-gold/20 text-hifa-gold'"
                          >
                            {{ p.is_approved ? 'Aprobado' : 'Pendiente' }}
                          </span>
                        </td>
                        <td class="px-5 py-4">
                          <div class="flex gap-2 justify-end">
                            @if (!p.is_approved) {
                              <button
                                (click)="aprobar('productos', p.id, true)"
                                class="text-xs px-3 py-1.5 rounded-lg bg-green-500/15 text-green-400 hover:bg-green-500/25 transition-colors duration-200 active:scale-[0.97]"
                              >Aprobar</button>
                            } @else {
                              <button
                                (click)="aprobar('productos', p.id, false)"
                                class="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors duration-200 active:scale-[0.97]"
                              >Rechazar</button>
                            }
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          }

          <!-- ── Blog tab ─────────────────────────────────────────────── -->
          @if (tabActivo() === 'blog') {
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-white font-display font-semibold text-2xl">Gestionar blog</h2>
              <button
                (click)="mostrarFormBlog.set(true)"
                class="btn-primary text-sm"
              >
                Nuevo articulo
              </button>
            </div>

            <!-- New post form -->
            @if (mostrarFormBlog()) {
              <div class="rounded-2xl bg-white/5 border border-white/10 p-6 mb-6 animate-scale-in">
                <h3 class="text-white font-medium mb-5">Nuevo articulo</h3>
                <div class="space-y-4">
                  <div>
                    <label class="label-field !text-white/50">Titulo</label>
                    <input type="text" [(ngModel)]="blogForm.titulo" placeholder="Titulo del articulo"
                           class="input-field bg-white/8 border-white/15 text-white placeholder:text-white/30" />
                  </div>
                  <div>
                    <label class="label-field !text-white/50">Extracto</label>
                    <input type="text" [(ngModel)]="blogForm.extracto" placeholder="Descripcion breve"
                           class="input-field bg-white/8 border-white/15 text-white placeholder:text-white/30" />
                  </div>
                  <div>
                    <label class="label-field !text-white/50">Categoria</label>
                    <select [(ngModel)]="blogForm.categoria"
                            class="input-field bg-white/8 border-white/15 text-white [&>option]:bg-hifa-indigo">
                      <option value="consumidor">Para consumidores</option>
                      <option value="fungicultor">Para fungicultores</option>
                    </select>
                  </div>
                  <div>
                    <label class="label-field !text-white/50">Contenido</label>
                    <textarea [(ngModel)]="blogForm.contenido" rows="6" placeholder="Contenido del articulo..."
                              class="input-field bg-white/8 border-white/15 text-white placeholder:text-white/30 resize-none"></textarea>
                  </div>
                  <div class="flex gap-3 pt-2">
                    <button (click)="publicarPost()" class="btn-primary text-sm">Publicar</button>
                    <button (click)="mostrarFormBlog.set(false)" class="btn-ghost text-white/60 text-sm">Cancelar</button>
                  </div>
                </div>
              </div>
            }

            <!-- Posts list placeholder -->
            <div class="rounded-2xl bg-white/3 border border-white/8 p-8 text-center">
              <p class="text-white/40 text-sm">Los articulos del blog apareceran aqui.</p>
              <button (click)="cargarTodo()" class="mt-4 text-xs text-hifa-blue hover:text-hifa-blue/70 transition-colors duration-200">
                Cargar articulos
              </button>
            </div>
          }

        </div>
      </main>
    </div>
  `,
})
export class SuperAdminComponent implements OnInit {
  readonly pbSvc  = inject(PocketBaseService);
  private router  = inject(Router);

  getSidebarLabel(): string {
    return this.sidebarItems.find(s => s.tab === this.tabActivo())?.label ?? '';
  }

  readonly tabActivo          = signal<AdminTab>('metricas');
  readonly metricas           = signal<{
    totalProductos: number;
    totalProductores: number;
    totalPosts: number;
    pendientesAprobacion: number;
  } | null>(null);
  readonly productores        = signal<Productor[]>([]);
  readonly productosAdmin     = signal<Producto[]>([]);
  readonly filtroAprobacion   = signal<'todos' | 'pendientes'>('todos');
  readonly loadingProductores = signal(true);
  readonly loadingProductosAdmin = signal(true);
  readonly mostrarFormBlog    = signal(false);

  blogForm = { titulo: '', extracto: '', categoria: 'consumidor', contenido: '' };

  readonly sidebarItems = [
    { tab: 'metricas'    as AdminTab, label: 'Metricas',    icon: '📊' },
    { tab: 'productores' as AdminTab, label: 'Productores', icon: '👨‍🌾' },
    { tab: 'productos'   as AdminTab, label: 'Productos',   icon: '🍄' },
    { tab: 'blog'        as AdminTab, label: 'Blog',        icon: '📝' },
  ];

  readonly metricCards = () => {
    const m = this.metricas();
    return [
      { label: 'Productos',   value: m?.totalProductos ?? '-',   sub: 'En el catalogo'    },
      { label: 'Productores', value: m?.totalProductores ?? '-', sub: 'Fungicultores'      },
      { label: 'Blog posts',  value: m?.totalPosts ?? '-',       sub: 'Articulos'          },
      { label: 'Pendientes',  value: m?.pendientesAprobacion ?? '-', sub: 'Por aprobar'    },
    ];
  };

  readonly productoresFiltrados = () => {
    if (this.filtroAprobacion() === 'pendientes') {
      return this.productores().filter(p => !p.is_approved);
    }
    return this.productores();
  };

  async ngOnInit() {
    await this.cargarTodo();
  }

  async cargarTodo() {
    try {
      const [met, prods, productos] = await Promise.all([
        this.pbSvc.getMetricas(),
        this.pbSvc.getProductores(''),    // todos, incluyendo no aprobados
        this.pbSvc.getProductos({ filter: '', perPage: 50 }), // todos
      ]);
      this.metricas.set(met);
      this.productores.set(prods.items);
      this.productosAdmin.set(productos.items);
    } catch {
      // sin backend
    } finally {
      this.loadingProductores.set(false);
      this.loadingProductosAdmin.set(false);
    }
  }

  async aprobar(collection: 'productores' | 'productos', id: string, approved: boolean) {
    try {
      await this.pbSvc.setApproved(collection, id, approved);
      if (collection === 'productores') {
        this.productores.update(list =>
          list.map(p => p.id === id ? { ...p, is_approved: approved } : p)
        );
      } else {
        this.productosAdmin.update(list =>
          list.map(p => p.id === id ? { ...p, is_approved: approved } : p)
        );
      }
    } catch { /* toast de error en produccion */ }
  }

  async publicarPost() {
    if (!this.blogForm.titulo) return;
    try {
      await this.pbSvc.crearBlogPost({
        ...this.blogForm,
        autor: this.pbSvc.currentUser()?.nombre ?? 'Admin',
      });
      this.mostrarFormBlog.set(false);
      this.blogForm = { titulo: '', extracto: '', categoria: 'consumidor', contenido: '' };
    } catch { /* toast */ }
  }

  logout() {
    this.pbSvc.logout();
    this.router.navigate(['/login']);
  }
}
