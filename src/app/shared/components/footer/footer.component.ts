import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-hifa-indigo text-white/80 pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        <!-- Top grid -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">

          <!-- Brand -->
          <div class="md:col-span-2">
            <img src="assets/logotipo-white.png" alt="HIFA Colombia" class="h-10 w-auto mb-4" />
            <p class="text-sm leading-relaxed text-white/60 max-w-xs">
              Marketplace descentralizado de hongos Orellanas. Conectamos fungicultores colombianos
              con consumidores directamente, sin intermediarios.
            </p>
            <p class="mt-6 font-display italic text-hifa-gold text-lg">Ideas, Grown Together.</p>
          </div>

          <!-- Nav -->
          <div>
            <p class="text-xs font-medium tracking-widest uppercase text-white/40 mb-4">Explorar</p>
            <ul class="space-y-2.5">
              @for (link of exploreLinks; track link.path) {
                <li>
                  <a
                    [routerLink]="link.path"
                    class="text-sm text-white/60 hover:text-white transition-colors duration-200"
                  >{{ link.label }}</a>
                </li>
              }
            </ul>
          </div>

          <!-- Productores -->
          <div>
            <p class="text-xs font-medium tracking-widest uppercase text-white/40 mb-4">Productores</p>
            <ul class="space-y-2.5">
              @for (link of productorLinks; track link.path) {
                <li>
                  <a
                    [routerLink]="link.path"
                    class="text-sm text-white/60 hover:text-white transition-colors duration-200"
                  >{{ link.label }}</a>
                </li>
              }
            </ul>
          </div>
        </div>

        <!-- Bottom -->
        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>2024 HIFA Colombia. Todos los derechos reservados.</p>
          <div class="flex gap-5">
            <a href="#" class="hover:text-white/70 transition-colors duration-200">Privacidad</a>
            <a href="#" class="hover:text-white/70 transition-colors duration-200">Terminos</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly exploreLinks = [
    { path: '/marketplace',  label: 'Catalogo de hongos' },
    { path: '/productores',  label: 'Directorio de productores' },
    { path: '/blog',         label: 'Blog y recetas' },
  ];

  readonly productorLinks = [
    { path: '/registro',         label: 'Registrarse como fungicultor' },
    { path: '/login',            label: 'Ingresar al dashboard' },
    { path: '/admin/productor',  label: 'Gestionar mis productos' },
  ];
}
