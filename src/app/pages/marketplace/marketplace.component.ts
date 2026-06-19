import { Component, signal, computed, inject, OnInit, effect } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PocketBaseService } from '../../core/services/pocketbase.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { Producto, CATEGORIAS, USOS, DEPARTAMENTOS } from '../../core/models/models';

@Component({
  selector: 'app-marketplace',
  standalone: true,
  imports: [RouterLink, FormsModule, DecimalPipe, RevealDirective],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream">

      <!-- Page header: -mt-20 cancela el spacer del navbar para que la imagen pase detrás del pill flotante -->
      <div class="relative overflow-hidden -mt-20 pt-36 pb-20"
           style="background-image: url('assets/background.jpg'); background-size: cover; background-position: center;">
        <div class="absolute inset-0 bg-hifa-indigo/78"></div>
        <div class="relative max-w-7xl mx-auto px-6 lg:px-8">
          <span class="inline-block text-xs font-medium tracking-widest uppercase text-hifa-gold/80 mb-4">
            Marketplace
          </span>
          <h1 class="heading-display text-white text-4xl lg:text-5xl mb-2">
            Catalogo de Orellanas
          </h1>
          <p class="text-white/85 text-base">
            {{ totalItems() }} productos disponibles en Colombia
          </p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8">

        <!-- ── Filters sidebar ─────────────────────────────────────────────── -->
        <aside class="lg:w-64 shrink-0">
          <div class="sticky top-24 space-y-7">

            <!-- Uso / Categoría de producto -->
            <div>
              <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Categoría</p>
              <div class="flex flex-wrap gap-2">
                <button
                  (click)="filtroUso.set('')"
                  class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                  [class]="filtroUso() === ''
                    ? 'bg-hifa-indigo text-white border-hifa-indigo'
                    : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                >
                  Todos
                </button>
                @for (uso of usos; track uso.value) {
                  <button
                    (click)="filtroUso.set(uso.value)"
                    class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                    [class]="filtroUso() === uso.value
                      ? 'bg-hifa-indigo text-white border-hifa-indigo'
                      : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                  >
                    {{ uso.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Variedad -->
            <div>
              <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Variedad</p>
              <div class="flex flex-wrap gap-2">
                <button
                  (click)="setCategoria('')"
                  class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                  [class]="filtroCategoria() === ''
                    ? 'bg-hifa-indigo text-white border-hifa-indigo'
                    : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                >
                  Todas
                </button>
                @for (cat of categorias; track cat.value) {
                  <button
                    (click)="setCategoria(cat.value)"
                    class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                    [class]="filtroCategoria() === cat.value
                      ? 'bg-hifa-indigo text-white border-hifa-indigo'
                      : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                  >
                    {{ cat.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Departamento -->
            <div>
              <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Departamento</p>
              <select
                [ngModel]="filtroDepartamento()"
                (ngModelChange)="setDepartamento($event)"
                class="input-field text-sm py-2.5"
              >
                <option value="">Todos los departamentos</option>
                @for (dep of departamentos; track dep) {
                  <option [value]="dep">{{ dep }}</option>
                }
              </select>
            </div>

            <!-- Municipio -->
            @if (filtroDepartamento()) {
              <div>
                <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Municipio</p>
                <input
                  type="text"
                  placeholder="Filtrar por municipio..."
                  [ngModel]="filtroMunicipio()"
                  (ngModelChange)="filtroMunicipio.set($event)"
                  class="input-field text-sm py-2.5"
                />
              </div>
            }

            <!-- Limpiar filtros -->
            @if (hayFiltrosActivos()) {
              <button
                (click)="limpiarFiltros()"
                class="w-full text-xs text-hifa-magenta hover:text-hifa-magenta/70 font-medium
                       transition-colors duration-200 text-left flex items-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
                Limpiar filtros
              </button>
            }
          </div>
        </aside>

        <!-- ── Product grid ──────────────────────────────────────────────── -->
        <div class="flex-1 min-w-0">

          @if (loading()) {
            <!-- Skeleton grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              @for (_ of [1,2,3,4,5,6]; track $index) {
                <div class="card-shell">
                  <div class="card-inner">
                    <div class="skeleton h-48"></div>
                    <div class="p-5 space-y-3">
                      <div class="skeleton h-4 rounded-lg w-1/3"></div>
                      <div class="skeleton h-5 rounded-lg w-2/3"></div>
                      <div class="skeleton h-4 rounded-lg w-1/2"></div>
                      <div class="skeleton h-9 rounded-xl mt-2"></div>
                    </div>
                  </div>
                </div>
              }
            </div>

          } @else if (error()) {
            <!-- Error state -->
            <div class="flex flex-col items-center justify-center py-24 text-center">
              <div class="w-14 h-14 rounded-full bg-hifa-magenta/10 flex items-center justify-center mb-4">
                <svg class="w-7 h-7 text-hifa-magenta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M12 9v3m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <p class="text-hifa-indigo font-display font-semibold text-lg">Error al cargar productos</p>
              <p class="text-hifa-muted text-sm mt-1">Verifica tu conexion e intenta de nuevo.</p>
              <button (click)="cargarProductos()" class="btn-outline mt-6 text-sm">Reintentar</button>
            </div>

          } @else if (productosFiltrados().length === 0) {
            <!-- Empty state -->
            <div class="flex flex-col items-center justify-center py-24 text-center">
              <div class="w-14 h-14 rounded-full bg-hifa-indigo/8 flex items-center justify-center mb-4">
                <svg class="w-7 h-7 text-hifa-indigo/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                </svg>
              </div>
              <p class="text-hifa-indigo font-display font-semibold text-lg">Sin resultados</p>
              <p class="text-hifa-muted text-sm mt-1">Prueba con otros filtros o departamento.</p>
              <button (click)="limpiarFiltros()" class="btn-outline mt-6 text-sm">Ver todos</button>
            </div>

          } @else {
            <!-- Products grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              @for (producto of productosFiltrados(); track producto.id; let i = $index) {
                <article
                  appReveal
                  class="card-shell group"
                  [style.transition-delay]="((i % 6) * 55) + 'ms'"
                >
                  <div class="card-inner">
                    <!-- Image -->
                    <a [routerLink]="['/marketplace/producto', producto.id]" class="block overflow-hidden">
                      <img
                        [src]="getImgUrl(producto)"
                        [alt]="producto.nombre"
                        class="w-full h-48 object-cover transition-transform duration-[600ms] ease-out-expo
                               group-hover:scale-[1.06]"
                        loading="lazy"
                      />
                    </a>

                    <!-- Info -->
                    <div class="p-5">
                      <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="text-xs text-hifa-blue font-medium bg-hifa-blue/8 px-2.5 py-0.5 rounded-full">
                          {{ getCategoriaLabel(producto.categoria) }}
                        </span>
                        <span class="text-xs text-hifa-muted">
                          {{ producto.expand?.['productor']?.['departamento'] ?? '' }}
                        </span>
                      </div>

                      <a [routerLink]="['/marketplace/producto', producto.id]">
                        <h3 class="font-display font-semibold text-hifa-indigo text-lg leading-snug mb-1
                                   group-hover:text-hifa-blue transition-colors duration-200">
                          {{ producto.nombre }}
                        </h3>
                      </a>

                      <p class="text-hifa-muted text-xs leading-relaxed line-clamp-2 mb-4">
                        {{ producto.descripcion }}
                      </p>

                      <div class="flex items-center justify-between">
                        <div>
                          <span class="font-display font-bold text-hifa-indigo text-xl">
                            $ {{ producto.precio | number:'1.0-0' }}
                          </span>
                          <span class="text-hifa-muted text-xs ml-1">/ {{ producto.unidad }}</span>
                        </div>
                        <a
                          [routerLink]="['/marketplace/producto', producto.id]"
                          class="btn-primary text-xs px-4 py-2"
                        >
                          Ver mas
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class MarketplaceComponent implements OnInit {
  private readonly pbSvc = inject(PocketBaseService);
  private readonly route = inject(ActivatedRoute);

  readonly productos       = signal<Producto[]>([]);
  readonly loading         = signal(true);
  readonly error           = signal(false);
  readonly filtroUso          = signal('');
  readonly filtroCategoria    = signal('');
  readonly filtroDepartamento = signal('');
  readonly filtroMunicipio    = signal('');

  readonly usos         = USOS;
  readonly categorias   = CATEGORIAS;
  readonly departamentos = DEPARTAMENTOS;

  readonly productosFiltrados = computed(() => {
    let lista = this.productos();

    if (this.filtroUso()) {
      lista = lista.filter(p => p.uso === this.filtroUso());
    }
    if (this.filtroCategoria()) {
      lista = lista.filter(p => p.categoria === this.filtroCategoria());
    }
    if (this.filtroDepartamento()) {
      lista = lista.filter(p =>
        p.expand?.['productor']?.['departamento'] === this.filtroDepartamento()
      );
    }
    if (this.filtroMunicipio()) {
      const q = this.filtroMunicipio().toLowerCase();
      lista = lista.filter(p =>
        p.expand?.['productor']?.['municipio']?.toLowerCase().includes(q)
      );
    }
    return lista;
  });

  readonly totalItems = computed(() => this.productosFiltrados().length);
  readonly hayFiltrosActivos = computed(() =>
    !!(this.filtroUso() || this.filtroCategoria() || this.filtroDepartamento() || this.filtroMunicipio())
  );

  async ngOnInit() {
    // Aplica query param departamento si viene del home search
    this.route.queryParams.subscribe(params => {
      if (params['departamento']) this.filtroDepartamento.set(params['departamento']);
    });
    await this.cargarProductos();
  }

  async cargarProductos() {
    this.loading.set(true);
    this.error.set(false);
    try {
      const result = await this.pbSvc.getProductos({ perPage: 50 });
      this.productos.set(result.items);
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  setCategoria(cat: string)    { this.filtroCategoria.set(cat);     }
  setDepartamento(dep: string) { this.filtroDepartamento.set(dep);  }

  limpiarFiltros() {
    this.filtroUso.set('');
    this.filtroCategoria.set('');
    this.filtroDepartamento.set('');
    this.filtroMunicipio.set('');
  }

  getCategoriaLabel(value: string): string {
    return CATEGORIAS.find(c => c.value === value)?.label ?? value;
  }

  getImgUrl(producto: Producto): string {
    // Mock data ya tiene URL completa; PocketBase usa nombre de archivo
    if (producto.imagen?.startsWith('http')) return producto.imagen;
    if (producto.imagen) return this.pbSvc.getFileUrl('productos', producto.id, producto.imagen);
    return `https://picsum.photos/seed/hifa-prod-${producto.id}/600/400`;
  }
}
