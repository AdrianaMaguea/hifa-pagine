import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PocketBaseService } from '../../core/services/pocketbase.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { Productor, DEPARTAMENTOS, CATEGORIAS, CAPACIDADES } from '../../core/models/models';

@Component({
  selector: 'app-productores',
  standalone: true,
  imports: [RouterLink, FormsModule, RevealDirective],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream">

      <!-- Header -->
      <div class="relative overflow-hidden -mt-20 pt-36 pb-20"
           style="background-image: url('assets/background.jpg'); background-size: cover; background-position: center;">
        <div class="absolute inset-0 bg-hifa-indigo/78"></div>
        <div class="relative max-w-7xl mx-auto px-6 lg:px-8">
          <span class="inline-block text-xs font-medium tracking-widest uppercase text-hifa-gold/80 mb-4">
            Directorio
          </span>
          <h1 class="heading-display text-white text-5xl lg:text-6xl mb-4">Fungicultores</h1>
          <p class="text-white/85 text-lg max-w-lg leading-relaxed">
            Conoce a las personas detras de cada hongo. Cada productor tiene su historia,
            su region y su forma unica de cultivar.
          </p>

          <!-- Search + departamento -->
          <div class="flex flex-col sm:flex-row gap-3 mt-8 max-w-xl">
            <input
              type="text"
              placeholder="Buscar productor..."
              [ngModel]="busqueda()"
              (ngModelChange)="busqueda.set($event)"
              class="flex-1 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40
                     text-sm px-4 py-3 focus:outline-none focus:border-hifa-gold/60 transition-colors duration-200"
            />
            <select
              [ngModel]="filtroDep()"
              (ngModelChange)="filtroDep.set($event); filtroMunicipio.set('')"
              class="rounded-xl bg-white/10 border border-white/15 text-white text-sm px-4 py-3
                     focus:outline-none focus:border-hifa-gold/60 transition-colors duration-200
                     [&>option]:bg-hifa-indigo"
            >
              <option value="">Todos los departamentos</option>
              @for (dep of departamentos; track dep) {
                <option [value]="dep">{{ dep }}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <!-- Content: sidebar + grid -->
      <div class="max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-10">

        <!-- ── Sidebar de filtros ──────────────────────────────────────────── -->
        <aside class="lg:w-60 shrink-0">
          <div class="sticky top-24 space-y-7">

            <!-- Ciudad (solo si hay departamento) -->
            @if (filtroDep()) {
              <div>
                <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Ciudad</p>
                <input
                  type="text"
                  placeholder="Filtrar por ciudad..."
                  [ngModel]="filtroMunicipio()"
                  (ngModelChange)="filtroMunicipio.set($event)"
                  class="input-field text-sm py-2.5"
                />
              </div>
            }

            <!-- Tipo de producto -->
            <div>
              <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Tipo de producto</p>
              <div class="flex flex-wrap gap-2">
                <button
                  (click)="filtroVariedad.set('')"
                  class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                  [class]="filtroVariedad() === ''
                    ? 'bg-hifa-indigo text-white border-hifa-indigo'
                    : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                >
                  Todos
                </button>
                @for (cat of categorias; track cat.value) {
                  <button
                    (click)="filtroVariedad.set(cat.value)"
                    class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-[0.97]"
                    [class]="filtroVariedad() === cat.value
                      ? 'bg-hifa-indigo text-white border-hifa-indigo'
                      : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                  >
                    {{ cat.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Capacidad de producción -->
            <div>
              <p class="text-xs font-medium tracking-widest uppercase text-hifa-muted mb-3">Capacidad</p>
              <div class="flex flex-col gap-2">
                <button
                  (click)="filtroCapacidad.set('')"
                  class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border text-left transition-all duration-200 active:scale-[0.97]"
                  [class]="filtroCapacidad() === ''
                    ? 'bg-hifa-indigo text-white border-hifa-indigo'
                    : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                >
                  Todas
                </button>
                @for (cap of capacidades; track cap.value) {
                  <button
                    (click)="filtroCapacidad.set(cap.value)"
                    class="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium border text-left transition-all duration-200 active:scale-[0.97]"
                    [class]="filtroCapacidad() === cap.value
                      ? 'bg-hifa-indigo text-white border-hifa-indigo'
                      : 'border-hifa-indigo/20 text-hifa-indigo hover:border-hifa-indigo/50'"
                  >
                    <span>{{ cap.label }}</span>
                    <span class="opacity-60 font-normal">{{ cap.desc }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Limpiar filtros -->
            @if (hayFiltrosActivos()) {
              <button
                (click)="limpiar()"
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

        <!-- ── Grid de productores ─────────────────────────────────────────── -->
        <div class="flex-1 min-w-0">

          @if (loading()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              @for (_ of [1,2,3,4,5,6]; track $index) {
                <div class="card-shell">
                  <div class="card-inner p-5">
                    <div class="skeleton w-16 h-16 rounded-full mx-auto mb-4"></div>
                    <div class="skeleton h-5 rounded-lg w-2/3 mx-auto mb-2"></div>
                    <div class="skeleton h-4 rounded-lg w-1/2 mx-auto mb-4"></div>
                    <div class="skeleton h-9 rounded-xl"></div>
                  </div>
                </div>
              }
            </div>

          } @else if (productoresFiltrados().length === 0) {
            <div class="text-center py-24">
              <p class="font-display text-hifa-indigo text-2xl font-semibold mb-2">Sin resultados</p>
              <p class="text-hifa-muted text-sm">Prueba con otros filtros.</p>
              <button (click)="limpiar()" class="btn-outline mt-6 text-sm">Ver todos</button>
            </div>

          } @else {
            <div class="flex items-center justify-between mb-8">
              <p class="text-hifa-muted text-sm">
                {{ productoresFiltrados().length }} productores encontrados
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              @for (p of productoresFiltrados(); track p.id; let i = $index) {
                <article
                  appReveal
                  class="card-shell group cursor-pointer"
                  [style.transition-delay]="((i % 6) * 50) + 'ms'"
                  [style.animation-delay]="((i % 6) * 60) + 'ms'"
                >
                  <div class="card-inner p-6 text-center flex flex-col items-center
                              transition-transform duration-300 ease-out group-hover:-translate-y-1">
                    <a [routerLink]="['/productores', p.id]" class="block mb-4">
                      <img
                        [src]="getAvatarUrl(p)"
                        [alt]="p.nombre"
                        class="w-20 h-20 rounded-full object-cover ring-4 ring-hifa-cream
                               transition-transform duration-300 group-hover:scale-[1.08]"
                      />
                    </a>
                    <a [routerLink]="['/productores', p.id]"
                       class="font-display font-semibold text-hifa-indigo text-lg leading-snug mb-1
                              group-hover:text-hifa-blue transition-colors duration-200">
                      {{ p.nombre }}
                    </a>
                    <p class="text-hifa-muted text-xs mb-1">{{ p.municipio }}</p>
                    <span class="text-xs font-medium px-2.5 py-0.5 rounded-full bg-hifa-blue/8 text-hifa-blue mb-3">
                      {{ p.departamento }}
                    </span>

                    <!-- Variedades -->
                    @if (p.variedades?.length) {
                      <div class="flex flex-wrap justify-center gap-1 mb-3">
                        @for (v of p.variedades!; track v) {
                          <span class="text-[10px] px-2 py-0.5 rounded-full bg-hifa-magenta/10 text-hifa-magenta font-medium">
                            {{ getVariedadLabel(v) }}
                          </span>
                        }
                      </div>
                    }

                    <!-- Capacidad -->
                    @if (p.capacidad) {
                      <span class="text-[10px] px-2.5 py-0.5 rounded-full border border-hifa-muted/40
                                   text-hifa-muted font-medium mb-3">
                        {{ getCapacidadLabel(p.capacidad) }}
                      </span>
                    }

                    @if (p.descripcion) {
                      <p class="text-hifa-muted text-xs leading-relaxed line-clamp-2 mb-5">{{ p.descripcion }}</p>
                    }

                    <a
                      [routerLink]="['/productores', p.id]"
                      class="btn-outline text-xs px-5 py-2 w-full text-center mt-auto"
                    >
                      Ver perfil
                    </a>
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
export class ProductoresComponent implements OnInit {
  readonly pbSvc = inject(PocketBaseService);

  readonly productores    = signal<Productor[]>([]);
  readonly loading        = signal(true);
  readonly busqueda       = signal('');
  readonly filtroDep      = signal('');
  readonly filtroMunicipio = signal('');
  readonly filtroVariedad  = signal('');
  readonly filtroCapacidad = signal('');

  readonly departamentos = DEPARTAMENTOS;
  readonly categorias    = CATEGORIAS;
  readonly capacidades   = CAPACIDADES;

  readonly productoresFiltrados = computed(() => {
    let lista = this.productores();

    if (this.busqueda()) {
      const q = this.busqueda().toLowerCase();
      lista = lista.filter(p => p.nombre.toLowerCase().includes(q));
    }
    if (this.filtroDep()) {
      lista = lista.filter(p => p.departamento === this.filtroDep());
    }
    if (this.filtroMunicipio()) {
      const q = this.filtroMunicipio().toLowerCase();
      lista = lista.filter(p => p.municipio?.toLowerCase().includes(q));
    }
    if (this.filtroVariedad()) {
      lista = lista.filter(p => p.variedades?.includes(this.filtroVariedad() as any));
    }
    if (this.filtroCapacidad()) {
      lista = lista.filter(p => p.capacidad === this.filtroCapacidad());
    }
    return lista;
  });

  readonly hayFiltrosActivos = computed(() =>
    !!(this.busqueda() || this.filtroDep() || this.filtroMunicipio() || this.filtroVariedad() || this.filtroCapacidad())
  );

  async ngOnInit() {
    try {
      const result = await this.pbSvc.getProductores();
      this.productores.set(result.items);
    } catch {
      // sin backend: empty state
    } finally {
      this.loading.set(false);
    }
  }

  limpiar() {
    this.busqueda.set('');
    this.filtroDep.set('');
    this.filtroMunicipio.set('');
    this.filtroVariedad.set('');
    this.filtroCapacidad.set('');
  }

  getVariedadLabel(value: string): string {
    return CATEGORIAS.find(c => c.value === value)?.label ?? value;
  }

  getCapacidadLabel(value: string): string {
    return CAPACIDADES.find(c => c.value === value)?.label ?? value;
  }

  getAvatarUrl(p: Productor): string {
    if (p.avatar?.startsWith('http')) return p.avatar;
    if (p.avatar) return this.pbSvc.getFileUrl('productores', p.id, p.avatar);
    return `https://picsum.photos/seed/farmer-col-${p.id}/120/120`;
  }
}
