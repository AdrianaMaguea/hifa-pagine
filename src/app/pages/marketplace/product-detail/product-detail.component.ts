import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { PocketBaseService } from '../../../core/services/pocketbase.service';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { Producto, Productor, CATEGORIAS } from '../../../core/models/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, RevealDirective],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream">

      @if (loading()) {
        <!-- Skeleton -->
        <div class="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div class="skeleton h-4 w-48 rounded-lg mb-8"></div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div class="skeleton h-[480px] rounded-2xl"></div>
            <div class="space-y-4">
              <div class="skeleton h-5 w-24 rounded-full"></div>
              <div class="skeleton h-10 w-3/4 rounded-xl"></div>
              <div class="skeleton h-8 w-1/3 rounded-lg"></div>
              <div class="skeleton h-24 rounded-xl"></div>
              <div class="skeleton h-12 rounded-full"></div>
            </div>
          </div>
        </div>

      } @else if (error()) {
        <div class="flex flex-col items-center justify-center min-h-[60dvh] text-center px-6">
          <p class="font-display text-hifa-indigo text-2xl font-semibold mb-2">Producto no encontrado</p>
          <p class="text-hifa-muted text-sm mb-8">Es posible que haya sido eliminado o no este disponible.</p>
          <a routerLink="/marketplace" class="btn-outline">Volver al catalogo</a>
        </div>

      } @else if (producto()) {
        <!-- Breadcrumb -->
        <div class="border-b border-hifa-indigo/8 bg-white">
          <div class="max-w-7xl mx-auto px-6 lg:px-8 py-4">
            <nav class="flex items-center gap-2 text-xs text-hifa-muted">
              <a routerLink="/" class="hover:text-hifa-indigo transition-colors duration-200">Inicio</a>
              <span>/</span>
              <a routerLink="/marketplace" class="hover:text-hifa-indigo transition-colors duration-200">Catalogo</a>
              <span>/</span>
              <span class="text-hifa-indigo font-medium truncate max-w-[200px]">{{ producto()!.nombre }}</span>
            </nav>
          </div>
        </div>

        <!-- Main content -->
        <div class="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">

            <!-- Image gallery -->
            <div class="animate-fade-up">
              <div class="card-shell">
                <div class="card-inner">
                  <img
                    [src]="imagenPrincipal()"
                    [alt]="producto()!.nombre"
                    class="w-full h-[420px] lg:h-[520px] object-cover"
                  />
                </div>
              </div>

              <!-- Thumbnails -->
              @if ((producto()!.imagenes?.length ?? 0) > 1) {
                <div class="flex gap-3 mt-4">
                  @for (img of producto()!.imagenes; track img; let i = $index) {
                    <button
                      (click)="imagenIndex.set(i)"
                      class="card-shell w-20 h-20 shrink-0 transition-all duration-200"
                      [class.ring-2]="imagenIndex() === i"
                      [class.ring-hifa-magenta]="imagenIndex() === i"
                    >
                      <div class="card-inner w-full h-full">
                        <img
                          [src]="pbSvc.getFileUrl('productos', producto()!.id, img)"
                          class="w-full h-full object-cover"
                          [alt]="'Imagen ' + (i+1)"
                        />
                      </div>
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Product info -->
            <div class="animate-fade-up lg:pt-4" style="animation-delay: 100ms">

              <div class="flex items-center gap-2 mb-4">
                <span class="text-xs font-medium px-3 py-1 rounded-full bg-hifa-blue/10 text-hifa-blue">
                  {{ getCategoriaLabel(producto()!.categoria) }}
                </span>
                @if (producto()!.stock > 0) {
                  <span class="text-xs font-medium px-3 py-1 rounded-full bg-green-50 text-green-700">
                    Disponible
                  </span>
                } @else {
                  <span class="text-xs font-medium px-3 py-1 rounded-full bg-red-50 text-red-600">
                    Sin stock
                  </span>
                }
              </div>

              <h1 class="heading-display text-hifa-indigo text-4xl lg:text-5xl mb-3">
                {{ producto()!.nombre }}
              </h1>

              <div class="flex items-baseline gap-2 mb-6">
                <span class="font-display font-bold text-hifa-gold text-4xl">
                  $ {{ producto()!.precio | number:'1.0-0' }}
                </span>
                <span class="text-hifa-muted text-base">/ {{ producto()!.unidad }}</span>
              </div>

              <p class="text-hifa-muted leading-relaxed mb-6">{{ producto()!.descripcion }}</p>

              <!-- Stock info -->
              <div class="flex items-center gap-6 py-4 border-y border-hifa-indigo/8 mb-8">
                <div>
                  <p class="text-xs text-hifa-muted tracking-wide uppercase mb-0.5">Stock disponible</p>
                  <p class="font-display font-semibold text-hifa-indigo text-xl">
                    {{ producto()!.stock }} {{ producto()!.unidad }}
                  </p>
                </div>
                @if (productor()) {
                  <div class="border-l border-hifa-indigo/10 pl-6">
                    <p class="text-xs text-hifa-muted tracking-wide uppercase mb-0.5">Ubicacion</p>
                    <p class="font-medium text-hifa-indigo text-sm">
                      {{ productor()!.municipio }}, {{ productor()!.departamento }}
                    </p>
                  </div>
                }
              </div>

              <!-- WhatsApp CTA (primary action) -->
              @if (productor()) {
                <a
                  [href]="getWhatsAppLink(productor()!.whatsapp || productor()!.telefono, productor()!.nombre, producto()!.nombre)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center justify-center gap-3 w-full rounded-full bg-[#25D366] text-white
                         font-medium text-base py-4 px-8 mb-4
                         transition-all duration-250 ease-out-expo
                         hover:bg-[#20BD5A] active:scale-[0.97]"
                >
                  <!-- WhatsApp icon -->
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Contactar por WhatsApp
                </a>

                <!-- Producer card -->
                <a
                  [routerLink]="['/productores', productor()!.id]"
                  class="card-shell block group"
                >
                  <div class="card-inner flex items-center gap-4 p-4 hover:bg-hifa-indigo/2 transition-colors duration-200">
                    <img
                      [src]="productor()!.avatar
                        ? pbSvc.getFileUrl('productores', productor()!.id, productor()!.avatar)
                        : 'https://picsum.photos/seed/farmer-' + productor()!.id + '/80/80'"
                      [alt]="productor()!.nombre"
                      class="w-12 h-12 rounded-full object-cover shrink-0"
                    />
                    <div class="flex-1 min-w-0">
                      <p class="text-xs text-hifa-muted">Vendedor</p>
                      <p class="font-medium text-hifa-indigo truncate group-hover:text-hifa-blue transition-colors duration-200">
                        {{ productor()!.nombre }}
                      </p>
                      <p class="text-xs text-hifa-muted">{{ productor()!.municipio }}, {{ productor()!.departamento }}</p>
                    </div>
                    <svg class="w-4 h-4 text-hifa-muted group-hover:translate-x-1 transition-transform duration-200 shrink-0"
                         fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                    </svg>
                  </div>
                </a>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class ProductDetailComponent implements OnInit {
  readonly pbSvc   = inject(PocketBaseService);
  private route    = inject(ActivatedRoute);
  private router   = inject(Router);

  readonly producto     = signal<Producto | null>(null);
  readonly productor    = signal<Productor | null>(null);
  readonly loading      = signal(true);
  readonly error        = signal(false);
  readonly imagenIndex  = signal(0);

  readonly imagenPrincipal = () => {
    const p = this.producto();
    if (!p) return '';
    const imagenes = p.imagenes ?? [];
    const idx = this.imagenIndex();
    const filename = imagenes[idx] || p.imagen;
    if (!filename) return `https://picsum.photos/seed/hifa-prod-${p.id}/800/600`;
    // Mock: URL completa; PocketBase: nombre de archivo
    if (filename.startsWith('http')) return filename;
    return this.pbSvc.getFileUrl('productos', p.id, filename);
  };

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/marketplace']); return; }

    try {
      const p = await this.pbSvc.getProducto(id);
      this.producto.set(p);
      if (p.expand?.['productor']) {
        this.productor.set(p.expand['productor'] as unknown as Productor);
      }
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  /** Genera el link de WhatsApp con mensaje pre-rellenado */
  getWhatsAppLink(telefono: string, nombreProductor: string, nombreProducto: string): string {
    const texto = encodeURIComponent(
      `Hola ${nombreProductor}, vi tu producto ${nombreProducto} en HIFA Colombia y me interesa coordinar la compra.`
    );
    return `https://wa.me/${telefono}?text=${texto}`;
  }

  getCategoriaLabel(value: string): string {
    return CATEGORIAS.find(c => c.value === value)?.label ?? value;
  }
}
