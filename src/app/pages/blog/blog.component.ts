import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { PocketBaseService } from '../../core/services/pocketbase.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { BlogPost } from '../../core/models/models';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [RouterLink, SlicePipe, RevealDirective],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream">

      <!-- Header -->
      <div class="relative overflow-hidden -mt-20 pt-36 pb-14"
           style="background-image: url('assets/blog.jpg'); background-size: cover; background-position: center;">
        <div class="absolute inset-0 bg-hifa-indigo/78"></div>
        <div class="relative max-w-7xl mx-auto px-6 lg:px-8">
          <span class="inline-block text-xs font-medium tracking-widest uppercase text-hifa-gold/80 mb-4">Blog</span>
          <h1 class="heading-display text-white text-5xl lg:text-6xl mb-4">Blog HIFA</h1>
          <p class="text-white/85 text-lg max-w-xl leading-relaxed">
            Recetas, beneficios nutricionales y guias tecnicas de cultivo para la comunidad fungicola colombiana.
          </p>

          <!-- Tabs -->
          <div class="relative flex gap-0 mt-8 w-fit rounded-xl bg-white/10 p-1">
            <!-- Background pill -->
            <div
              class="absolute top-1 bottom-1 rounded-lg bg-white transition-all duration-300 ease-out-expo"
              [style.left]="tabActivo() === 'consumidor' ? '4px' : '50%'"
              [style.right]="tabActivo() === 'consumidor' ? '50%' : '4px'"
            ></div>

            <button
              (click)="tabActivo.set('consumidor')"
              class="relative z-10 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors duration-300"
              [class]="tabActivo() === 'consumidor' ? 'text-hifa-indigo' : 'text-white/70 hover:text-white'"
            >
              Para consumidores
            </button>
            <button
              (click)="tabActivo.set('fungicultor')"
              class="relative z-10 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors duration-300"
              [class]="tabActivo() === 'fungicultor' ? 'text-hifa-indigo' : 'text-white/70 hover:text-white'"
            >
              Para fungicultores
            </button>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="max-w-7xl mx-auto px-6 lg:px-8 py-14">

        @if (loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (_ of [1,2,3,4,5,6]; track $index) {
              <div class="space-y-3">
                <div class="skeleton h-56 rounded-2xl"></div>
                <div class="skeleton h-4 rounded-lg w-1/4"></div>
                <div class="skeleton h-6 rounded-lg w-5/6"></div>
                <div class="skeleton h-4 rounded-lg w-2/3"></div>
              </div>
            }
          </div>

        } @else if (postsFiltrados().length === 0) {
          <div class="text-center py-24">
            <div class="w-16 h-16 rounded-full bg-hifa-gold/15 flex items-center justify-center mx-auto mb-5">
              <svg class="w-8 h-8 text-hifa-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <p class="font-display text-hifa-indigo text-2xl font-semibold mb-2">
              Contenido proximamente
            </p>
            <p class="text-hifa-muted text-sm leading-relaxed max-w-xs mx-auto">
              Estamos preparando articulos sobre
              {{ tabActivo() === 'consumidor' ? 'recetas y beneficios nutricionales' : 'tecnicas de cultivo y sustrato' }}.
            </p>
          </div>

        } @else {
          <!-- Featured first post -->
          <article appReveal class="card-shell mb-8 group cursor-pointer">
            <div class="card-inner flex flex-col md:flex-row min-h-[320px]">
              <div class="md:w-1/2 overflow-hidden">
                <img
                  [src]="postsFiltrados()[0].imagen || 'https://picsum.photos/seed/blog-hifa-feature/800/500'"
                  [alt]="postsFiltrados()[0].titulo"
                  class="w-full h-60 md:h-full object-cover transition-transform duration-[700ms] ease-out-expo group-hover:scale-[1.04]"
                />
              </div>
              <div class="flex-1 p-8 lg:p-12 flex flex-col justify-center">
                <span class="text-xs font-medium tracking-widest uppercase text-hifa-blue mb-4">
                  {{ tabActivo() === 'consumidor' ? 'Recetas y beneficios' : 'Tecnicas de cultivo' }}
                </span>
                <h2 class="font-display font-bold text-hifa-indigo text-3xl lg:text-4xl leading-snug mb-4
                           group-hover:text-hifa-blue transition-colors duration-200">
                  {{ postsFiltrados()[0].titulo }}
                </h2>
                <p class="text-hifa-muted leading-relaxed mb-6 line-clamp-3">{{ postsFiltrados()[0].extracto }}</p>
                <div class="flex items-center gap-4">
                  <span class="text-xs text-hifa-muted">{{ postsFiltrados()[0].created | slice:0:10 }}</span>
                  @if (postsFiltrados()[0].autor) {
                    <span class="text-xs text-hifa-muted">por {{ postsFiltrados()[0].autor }}</span>
                  }
                </div>
              </div>
            </div>
          </article>

          <!-- Rest of posts grid -->
          @if (postsFiltrados().length > 1) {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (post of postsFiltrados().slice(1); track post.id; let i = $index) {
                <article appReveal class="card-shell group cursor-pointer" [style.transition-delay]="(i*65)+'ms'">
                  <div class="card-inner">
                    <div class="overflow-hidden">
                      <img
                        [src]="post.imagen || 'https://picsum.photos/seed/blog-hifa-' + i + '/600/380'"
                        [alt]="post.titulo"
                        class="w-full h-48 object-cover transition-transform duration-[600ms] ease-out-expo group-hover:scale-[1.06]"
                      />
                    </div>
                    <div class="p-6">
                      <span class="text-xs text-hifa-muted block mb-2">{{ post.created | slice:0:10 }}</span>
                      <h3 class="font-display font-semibold text-hifa-indigo text-xl leading-snug mb-3
                                 group-hover:text-hifa-blue transition-colors duration-200">
                        {{ post.titulo }}
                      </h3>
                      <p class="text-hifa-muted text-sm leading-relaxed line-clamp-2">{{ post.extracto }}</p>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class BlogComponent implements OnInit {
  private readonly pbSvc = inject(PocketBaseService);

  readonly posts    = signal<BlogPost[]>([]);
  readonly loading  = signal(true);
  readonly tabActivo = signal<'consumidor' | 'fungicultor'>('consumidor');

  readonly postsFiltrados = computed(() =>
    this.posts().filter(p => p.categoria === this.tabActivo())
  );

  async ngOnInit() {
    try {
      const result = await this.pbSvc.getBlogPosts(undefined, 20);
      this.posts.set(result.items);
    } catch {
      // empty state
    } finally {
      this.loading.set(false);
    }
  }
}
