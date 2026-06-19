import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { PocketBaseService } from '../../../core/services/pocketbase.service';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { Producto, Productor } from '../../../core/models/models';

@Component({
  selector: 'app-productor-profile',
  standalone: true,
  imports: [RouterLink, DecimalPipe, RevealDirective],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream">

      @if (loading()) {
        <div class="max-w-7xl mx-auto px-6 lg:px-8 py-14">
          <div class="skeleton h-60 rounded-2xl mb-8"></div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            @for (_ of [1,2,3]; track $index) {
              <div class="skeleton h-64 rounded-2xl"></div>
            }
          </div>
        </div>

      } @else if (!productor()) {
        <div class="flex flex-col items-center justify-center min-h-[60dvh] text-center px-6">
          <p class="font-display text-hifa-indigo text-2xl font-semibold mb-2">Productor no encontrado</p>
          <a routerLink="/productores" class="btn-outline mt-6">Ver directorio</a>
        </div>

      } @else {
        <!-- Profile hero -->
        <div class="relative overflow-hidden -mt-20 pt-36 pb-16"
             [style.background-image]="'url(' + heroImg + ')'"
             style="background-size: cover; background-position: center;">
          <div class="absolute inset-0 bg-hifa-indigo/78"></div>
          <div class="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-start gap-8">
            <img
              [src]="getAvatarUrl(productor()!)"
              [alt]="productor()!.nombre"
              class="w-28 h-28 rounded-2xl object-cover ring-4 ring-white/20 shrink-0"
            />
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-3">
                <span class="text-xs font-medium px-3 py-1 rounded-full bg-hifa-indigo text-white tracking-widest uppercase">
                  Fungicultor
                </span>
                <span class="text-xs text-white/70">{{ productor()!.departamento }}</span>
              </div>
              <h1 class="heading-display text-white text-4xl lg:text-5xl mb-3">
                {{ productor()!.nombre }}
              </h1>
              @if (productor()!.descripcion) {
                <p class="text-white/85 text-base leading-relaxed max-w-xl">
                  {{ productor()!.descripcion }}
                </p>
              }
              <div class="flex flex-wrap items-center gap-5 mt-6 text-sm text-white/70">
                @if (productor()!.municipio) {
                  <span class="flex items-center gap-1.5">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    {{ productor()!.municipio }}, {{ productor()!.departamento }}
                  </span>
                }
                <span>{{ productos().length }} productos activos</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Productos del productor: carrusel horizontal en mobile, grid en desktop -->
        <div class="max-w-7xl mx-auto px-6 lg:px-8 py-14">
          <div class="flex items-center justify-between mb-8" appReveal>
            <h2 class="font-display font-bold text-hifa-indigo text-3xl">Sus productos</h2>
          </div>

          @if (productos().length === 0) {
            <div class="text-center py-16 text-hifa-muted">
              <p class="font-display text-lg">Este productor aun no tiene productos publicados.</p>
            </div>
          } @else {
            <!-- Mobile: horizontal scroll carrusel -->
            <div class="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 lg:hidden snap-x snap-mandatory scrollbar-none">
              @for (p of productos(); track p.id) {
                <article class="card-shell w-64 shrink-0 snap-start">
                  <div class="card-inner">
                    <a [routerLink]="['/marketplace/producto', p.id]">
                      <img
                        [src]="getImgUrl(p)"
                        [alt]="p.nombre"
                        class="w-full h-40 object-cover"
                      />
                    </a>
                    <div class="p-4">
                      <p class="font-display font-semibold text-hifa-indigo text-base mb-1">{{ p.nombre }}</p>
                      <p class="font-bold text-hifa-gold text-lg">$ {{ p.precio | number:'1.0-0' }}
                        <span class="text-hifa-muted text-xs font-normal">/ {{ p.unidad }}</span>
                      </p>
                    </div>
                  </div>
                </article>
              }
            </div>

            <!-- Desktop: grid -->
            <div class="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-5">
              @for (p of productos(); track p.id; let i = $index) {
                <article appReveal class="card-shell group" [style.transition-delay]="(i*70)+'ms'">
                  <div class="card-inner">
                    <a [routerLink]="['/marketplace/producto', p.id]" class="block overflow-hidden">
                      <img
                        [src]="getImgUrl(p)"
                        [alt]="p.nombre"
                        class="w-full h-48 object-cover transition-transform duration-[600ms] ease-out-expo group-hover:scale-[1.06]"
                      />
                    </a>
                    <div class="p-5">
                      <h3 class="font-display font-semibold text-hifa-indigo text-lg mb-2 group-hover:text-hifa-blue transition-colors duration-200">
                        {{ p.nombre }}
                      </h3>
                      <div class="flex items-center justify-between">
                        <span class="font-bold text-hifa-gold text-xl">
                          $ {{ p.precio | number:'1.0-0' }}
                          <span class="text-hifa-muted text-xs font-normal">/ {{ p.unidad }}</span>
                        </span>
                        <a [routerLink]="['/marketplace/producto', p.id]" class="btn-primary text-xs px-4 py-2">
                          Ver
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ProductorProfileComponent implements OnInit {
  readonly pbSvc    = inject(PocketBaseService);
  private route     = inject(ActivatedRoute);
  private router    = inject(Router);

  readonly productor = signal<Productor | null>(null);
  readonly productos = signal<Producto[]>([]);
  readonly loading   = signal(true);

  readonly heroImg = Math.random() < 0.5 ? 'assets/setas.jpg' : 'assets/setas2.jpg';

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/productores']); return; }

    try {
      const [prod, prods] = await Promise.all([
        this.pbSvc.getProductor(id),
        this.pbSvc.getProductosByProductor(id),
      ]);
      this.productor.set(prod);
      this.productos.set(prods.items);
    } catch {
      this.productor.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  getAvatarUrl(p: Productor): string {
    if (p.avatar?.startsWith('http')) return p.avatar;
    if (p.avatar) return this.pbSvc.getFileUrl('productores', p.id, p.avatar);
    return `https://picsum.photos/seed/farmer-profile-${p.id}/200/200`;
  }

  getImgUrl(p: Producto): string {
    if (p.imagen?.startsWith('http')) return p.imagen;
    if (p.imagen) return this.pbSvc.getFileUrl('productos', p.id, p.imagen);
    return `https://picsum.photos/seed/hifa-prod-${p.id}/600/400`;
  }
}
