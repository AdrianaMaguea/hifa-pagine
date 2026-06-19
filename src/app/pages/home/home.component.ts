import { Component, signal, inject, OnInit, ElementRef, AfterViewInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PocketBaseService } from '../../core/services/pocketbase.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { BlogPost, DEPARTAMENTOS } from '../../core/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, SlicePipe, RevealDirective],
  template: `
    <!-- ───── HERO ──────────────────────────────────────────────────────────── -->
    <!-- -mt-20 cancela el spacer del navbar para que la imagen pase detrás del pill flotante -->
    <section class="relative min-h-[100dvh] -mt-20 overflow-hidden flex items-center"
             style="background-image: url('assets/background.jpg'); background-size: cover; background-position: center;">

      <!-- Gradiente suave solo en la parte inferior para anclar el texto -->
      <div class="absolute inset-x-0 bottom-0 h-1/2"
           style="background: linear-gradient(to top, rgba(31,43,72,0.55) 0%, transparent 100%)">
      </div>

      <div class="relative max-w-4xl mx-auto px-6 lg:px-8 w-full pt-40 pb-32 text-center">

        <!-- Left: copy + search -->
        <div class="animate-fade-up">
          <span class="inline-flex items-center gap-2 rounded-full bg-hifa-gold/20 border border-hifa-gold/30
                       text-hifa-gold text-xs font-medium px-3.5 py-1.5 tracking-widest uppercase mb-6">
            Marketplace de Orellanas
          </span>

          <h1 class="heading-display text-white text-5xl lg:text-7xl mb-6 text-balance">
            Hongos que
            <span class="text-hifa-gold italic"> nutren</span>
            <br>comunidades
          </h1>

          <p class="text-white/60 text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Conectamos fungicultores colombianos con consumidores directamente.
            Sin intermediarios, con trazabilidad completa.
          </p>

          <!-- Search widget -->
          <div class="bg-white/8 backdrop-blur-sm rounded-2xl p-4">
            <p class="text-white/50 text-xs font-medium tracking-wide uppercase mb-3">
              Encuentra productores cerca de ti
            </p>
            <div class="flex flex-col sm:flex-row gap-3">
              <select
                [(ngModel)]="searchDepartamento"
                class="flex-1 rounded-xl bg-white/10 border border-white/15 text-white text-sm px-4 py-3
                       focus:outline-none focus:border-hifa-gold/60 transition-colors duration-200
                       [&>option]:bg-hifa-indigo [&>option]:text-white"
              >
                <option value="">Departamento</option>
                @for (dep of departamentos; track dep) {
                  <option [value]="dep">{{ dep }}</option>
                }
              </select>
              <a
                [routerLink]="['/marketplace']"
                [queryParams]="{ departamento: searchDepartamento }"
                class="btn-primary bg-hifa-gold text-hifa-indigo hover:opacity-95 shrink-0"
              >
                Buscar
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

      </div>

      <!-- Scroll indicator removed (following anti-pattern rule) -->
    </section>

    <!-- ───── ¿POR QUÉ ELEGIR HIFA? ────────────────────────────────────────── -->
    <section class="min-h-[100dvh] bg-hifa-cream flex flex-col justify-center py-16 lg:py-20">
      <div class="max-w-7xl mx-auto px-6 lg:px-8 w-full flex flex-col gap-10">

        <!-- Encabezado -->
        <div appReveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span class="text-xs font-medium tracking-widest uppercase text-hifa-blue mb-3 block">
              Nuestra propuesta
            </span>
            <h2 class="heading-display text-hifa-indigo text-4xl lg:text-5xl text-balance">
              ¿Por qué elegir HIFA Colombia?
            </h2>
          </div>
          <p class="text-hifa-muted text-base max-w-sm leading-relaxed sm:text-right">
            Un ecosistema pensado para que el dinero llegue al campo
            y los hongos lleguen frescos a tu mesa.
          </p>
        </div>

        <!-- Bento grid — 3 cols, 2 filas -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">

          <!-- Bloque A: imagen gran formato (col-span-2, row-span-1) -->
          <div appReveal class="md:col-span-2 card-shell group cursor-default" style="transition-delay:50ms">
            <div class="card-inner relative h-72 lg:h-80">
              <img
                src="https://picsum.photos/seed/fungicultor-orellana-campo-col/900/500"
                alt="Fungicultor cosechando orellanas en Cundinamarca"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-[700ms] ease-in-out-expo group-hover:scale-[1.04]"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-hifa-indigo/85 via-hifa-indigo/15 to-transparent"></div>
              <div class="absolute bottom-0 left-0 right-0 p-7">
                <span class="text-hifa-gold text-[10px] font-semibold tracking-[0.2em] uppercase">01</span>
                <h3 class="font-display font-bold text-white text-2xl mt-1.5 mb-1.5">
                  Del cultivo directo a tu cocina
                </h3>
                <p class="text-white/70 text-sm leading-relaxed max-w-md">
                  Cada hongo publicado en HIFA tiene nombre de productor, municipio y fecha de cosecha.
                  Sabes exactamente de dónde viene y quién lo cultivó.
                </p>
              </div>
            </div>
          </div>

          <!-- Bloque B: acento musgo (col-span-1) -->
          <div appReveal class="card-shell" style="transition-delay:100ms">
            <div class="card-inner bg-hifa-magenta h-full p-7 flex flex-col justify-between min-h-[280px]">
              <div>
                <svg class="w-9 h-9 text-white/50 mb-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"/>
                </svg>
                <span class="text-white/50 text-[10px] font-semibold tracking-[0.2em] uppercase">02</span>
                <h3 class="font-display font-bold text-white text-xl mt-1.5 mb-2.5">
                  Trato directo, precio justo
                </h3>
                <p class="text-white/80 text-sm leading-relaxed">
                  Hablas directamente con el productor por WhatsApp.
                  Sin comisiones, sin plataformas intermedias: el precio que ves
                  es lo que recibe el campo.
                </p>
              </div>
              <a routerLink="/marketplace"
                 class="inline-flex items-center gap-2 text-white text-sm font-medium mt-5 group/link w-fit">
                Explorar catálogo
                <svg class="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1"
                     fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </a>
            </div>
          </div>

          <!-- Bloque C: stats (col-span-1) -->
          <div appReveal class="card-shell" style="transition-delay:150ms">
            <div class="card-inner bg-hifa-indigo h-full p-7 flex flex-col justify-between min-h-[260px]">
              <div>
                <span class="text-hifa-gold text-[10px] font-semibold tracking-[0.2em] uppercase">03</span>
                <h3 class="font-display font-bold text-white text-xl mt-1.5 mb-2.5">
                  Orellanas colombianas de altura
                </h3>
                <p class="text-white/65 text-sm leading-relaxed">
                  Las <em>Pleurotus</em> cultivadas en Colombia crecen en microclimas
                  únicos entre 1.400 y 2.600 m.s.n.m. Textura firme, sabor profundo,
                  altísimo valor nutricional.
                </p>
              </div>
              <div class="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-white/10">
                <div>
                  <p class="text-hifa-gold font-display font-bold text-3xl">8+</p>
                  <p class="text-white/45 text-xs mt-0.5 leading-tight">Departamentos</p>
                </div>
                <div>
                  <p class="text-hifa-gold font-display font-bold text-3xl">4</p>
                  <p class="text-white/45 text-xs mt-0.5 leading-tight">Variedades</p>
                </div>
                <div>
                  <p class="text-hifa-gold font-display font-bold text-3xl">30+</p>
                  <p class="text-white/45 text-xs mt-0.5 leading-tight">Fungicultores</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Bloque D: CTA fungicultor con imagen (col-span-2) -->
          <div appReveal class="md:col-span-2 card-shell group cursor-default" style="transition-delay:200ms">
            <div class="card-inner flex flex-col sm:flex-row min-h-[260px]">
              <div class="flex-1 p-7 flex flex-col justify-center">
                <span class="text-hifa-blue text-[10px] font-semibold tracking-[0.2em] uppercase mb-3">
                  Para fungicultores
                </span>
                <h3 class="font-display font-bold text-hifa-indigo text-2xl mb-2.5">
                  Vende tus hongos sin comisiones
                </h3>
                <p class="text-hifa-muted text-sm leading-relaxed mb-6 max-w-xs">
                  Crea tu perfil, sube tus productos con foto y precio,
                  y empieza a recibir consultas directamente en tu WhatsApp.
                  Sin tarifas ocultas ni contratos.
                </p>
                <div class="flex flex-wrap gap-3">
                  <a routerLink="/registro" class="btn-primary self-start">
                    Registrar mi cultivo
                  </a>
                  <a routerLink="/productores"
                     class="btn-ghost text-hifa-indigo self-start text-sm">
                    Ver productores activos
                  </a>
                </div>
              </div>
              <div class="w-full sm:w-64 lg:w-80 shrink-0 min-h-[200px] overflow-hidden">
                <img
                  src="https://picsum.photos/seed/pleurotus-bandeja-empaque-col/500/400"
                  alt="Empaque de orellanas listas para la venta"
                  class="w-full h-full object-cover transition-transform duration-[700ms] ease-in-out-expo group-hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ───── ÚLTIMOS POSTS DEL BLOG ─────────────────────────────────────── -->
    <section class="py-16 lg:py-20 bg-white">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div appReveal>
            <h2 class="heading-display text-hifa-indigo text-4xl lg:text-5xl">
              Nuestro Blog
            </h2>
            <p class="text-hifa-muted mt-3 text-base">Recetas, tecnicas y conocimiento fungicola.</p>
          </div>
          <a appReveal routerLink="/blog" class="btn-outline shrink-0">
            Ver todo el blog
          </a>
        </div>

        @if (loadingBlog()) {
          <!-- Skeleton -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (_ of [1,2,3]; track $index) {
              <div class="space-y-3">
                <div class="skeleton h-48 rounded-2xl"></div>
                <div class="skeleton h-4 rounded-lg w-1/3"></div>
                <div class="skeleton h-6 rounded-lg w-4/5"></div>
                <div class="skeleton h-4 rounded-lg w-2/3"></div>
              </div>
            }
          </div>
        } @else if (blogPosts().length > 0) {
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (post of blogPosts(); track post.id; let i = $index) {
              <article appReveal class="group cursor-pointer" [style.transition-delay]="(i*70)+'ms'">
                <a [routerLink]="['/blog']" class="block">
                  <div class="card-shell mb-4">
                    <div class="card-inner overflow-hidden">
                      <img
                        [src]="post.imagen || ('https://picsum.photos/seed/blog-hifa-' + i + '/600/400')"
                        [alt]="post.titulo"
                        class="w-full h-48 object-cover transition-transform duration-[600ms] ease-out-expo group-hover:scale-[1.05]"
                      />
                    </div>
                  </div>
                  <div class="flex items-center gap-2 mb-2">
                    <span
                      class="text-xs font-medium px-2.5 py-0.5 rounded-full"
                      [class]="post.categoria === 'consumidor'
                        ? 'bg-hifa-blue/10 text-hifa-blue'
                        : 'bg-hifa-gold/20 text-hifa-indigo'"
                    >
                      {{ post.categoria === 'consumidor' ? 'Para consumidores' : 'Para fungicultores' }}
                    </span>
                    <span class="text-hifa-muted text-xs">{{ post.created | slice:0:10 }}</span>
                  </div>
                  <h3 class="font-display font-semibold text-hifa-indigo text-xl leading-snug mb-2
                             group-hover:text-hifa-blue transition-colors duration-200">
                    {{ post.titulo }}
                  </h3>
                  <p class="text-hifa-muted text-sm leading-relaxed line-clamp-2">{{ post.extracto }}</p>
                </a>
              </article>
            }
          </div>
        } @else {
          <!-- Empty state -->
          <div class="text-center py-16 text-hifa-muted">
            <p class="text-lg font-display">El blog esta en construccion</p>
            <p class="text-sm mt-2">Pronto habra contenido sobre recetas y tecnicas de cultivo.</p>
          </div>
        }
      </div>
    </section>

    <!-- ───── CTA FINAL ───────────────────────────────────────────────────── -->
    <section class="py-28 bg-hifa-navy relative overflow-hidden">
      <div class="absolute inset-0 opacity-5"
           style="background: radial-gradient(ellipse at center, #EBB23C 0%, transparent 65%)">
      </div>
      <div class="relative max-w-3xl mx-auto px-6 text-center" appReveal>
        <p class="font-display italic text-hifa-gold text-lg mb-4">Ideas, Grown Together.</p>
        <h2 class="heading-display text-white text-4xl lg:text-5xl mb-6 text-balance">
          Listo para llevar tus Orellanas al mercado?
        </h2>
        <p class="text-white/60 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          Registrate como fungicultor, crea tu perfil y empieza a recibir consultas
          de compradores directamente a tu WhatsApp.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <a routerLink="/registro" class="btn-primary bg-hifa-gold text-hifa-indigo hover:opacity-95 text-base px-8 py-3.5">
            Unirme como productor
          </a>
          <a routerLink="/marketplace" class="btn-outline border-white/30 text-white hover:bg-white hover:text-hifa-indigo text-base px-8 py-3.5">
            Explorar catalogo
          </a>
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  private readonly pbSvc = inject(PocketBaseService);

  readonly blogPosts      = signal<BlogPost[]>([]);
  readonly loadingBlog    = signal(true);
  searchDepartamento = '';
  readonly departamentos  = DEPARTAMENTOS;

  async ngOnInit() {
    try {
      const result = await this.pbSvc.getBlogPosts(undefined, 3);
      this.blogPosts.set(result.items);
    } catch {
      // Backend no disponible: dejamos el empty state
    } finally {
      this.loadingBlog.set(false);
    }
  }
}
