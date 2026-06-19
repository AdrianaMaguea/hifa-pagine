import { Component, signal, inject, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PocketBaseService } from '../../../core/services/pocketbase.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <!-- Floating pill navbar -->
    <header
      class="fixed top-4 left-0 right-0 z-50 flex justify-center px-4"
      [class.top-2]="solid()"
    >
      <nav
        class="flex items-center gap-1 rounded-full px-3 py-2 transition-all duration-350 ease-out-expo"
        [class]="solid()
          ? 'bg-hifa-indigo/95 backdrop-blur-md shadow-xl shadow-hifa-indigo/20 gap-1'
          : 'bg-hifa-cream/40 backdrop-blur-md shadow-md shadow-black/8'"
      >
        <!-- Logo -->
        <a
          routerLink="/"
          class="flex items-center gap-2 px-3 py-1.5 rounded-full transition-opacity duration-200 hover:opacity-80"
        >
          <img
            src="assets/logotipo-white.png"
            alt="HIFA Colombia"
            class="h-7 w-auto transition-all duration-350"
            [class]="solid() ? 'brightness-100' : 'brightness-100'"
          />
        </a>

        <!-- Separator -->
        <div
          class="w-px h-5 mx-1 transition-colors duration-350"
          [class]="solid() ? 'bg-white/20' : 'bg-white/30'"
        ></div>

        <!-- Desktop links -->
        <div class="hidden md:flex items-center">
          @for (link of navLinks; track link.path) {
            <a
              [routerLink]="link.path"
              routerLinkActive
              #rla="routerLinkActive"
              class="px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200"
              [class]="rla.isActive
                ? 'bg-white/20 text-white'
                : solid()
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-white/80 hover:text-white hover:bg-white/10'"
            >
              {{ link.label }}
            </a>
          }
        </div>

        <!-- Separator -->
        <div
          class="hidden md:block w-px h-5 mx-1 transition-colors duration-350"
          [class]="solid() ? 'bg-white/20' : 'bg-white/30'"
        ></div>

        <!-- Auth CTA -->
        <div class="flex items-center gap-1.5">
          @if (pb.isAuthenticated()) {
            <a
              [routerLink]="pb.isAdmin() ? '/admin/super' : '/admin/productor'"
              class="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm transition-all duration-200"
              [class]="solid() ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-white/90 hover:text-white hover:bg-white/10'"
            >
              Dashboard
            </a>
            <button
              (click)="logout()"
              class="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.97]"
              [class]="solid()
                ? 'bg-white/15 text-white hover:bg-white/25'
                : 'bg-white/15 text-white hover:bg-white/25'"
            >
              Salir
            </button>
          } @else {
            <a
              routerLink="/login"
              class="hidden md:block px-3.5 py-2 rounded-full text-sm transition-all duration-200"
              [class]="solid() ? 'text-white/80 hover:text-white' : 'text-white/90 hover:text-white hover:bg-white/10'"
            >
              Ingresar
            </a>
            <a
              routerLink="/registro"
              class="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.97]"
              [class]="solid()
                ? 'bg-hifa-magenta text-white hover:opacity-90'
                : 'bg-hifa-magenta text-white hover:opacity-90'"
            >
              Registrarse
            </a>
          }
        </div>

        <!-- Mobile hamburger -->
        <button
          (click)="toggleMenu()"
          class="md:hidden relative w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-full transition-all duration-200 active:scale-[0.95]"
          [class]="solid() ? 'hover:bg-white/10' : 'hover:bg-white/10'"
          aria-label="Menu"
        >
          <span
            class="block w-4.5 h-0.5 rounded-full transition-all duration-300 ease-out-expo origin-center"
            [class]="menuOpen()
              ? (solid() ? 'rotate-45 translate-y-[3px] bg-white' : 'rotate-45 translate-y-[3px] bg-white')
              : (solid() ? 'bg-white' : 'bg-white')"
          ></span>
          <span
            class="block w-4.5 h-0.5 rounded-full transition-all duration-300 ease-out-expo origin-center"
            [class]="menuOpen()
              ? (solid() ? '-rotate-45 -translate-y-[3px] bg-white' : '-rotate-45 -translate-y-[3px] bg-hifa-indigo')
              : (solid() ? 'bg-white' : 'bg-hifa-indigo')"
          ></span>
        </button>
      </nav>
    </header>

    <!-- Mobile menu overlay -->
    @if (menuOpen()) {
      <div
        class="fixed inset-0 z-40 bg-hifa-navy/95 backdrop-blur-xl flex flex-col items-center justify-center gap-2 md:hidden"
        (click)="closeMenu()"
      >
        @for (link of navLinks; track link.path; let i = $index) {
          <a
            [routerLink]="link.path"
            routerLinkActive
            #rlaM="routerLinkActive"
            (click)="closeMenu()"
            class="text-2xl font-display font-semibold py-3 px-6 rounded-2xl
                   transition-all duration-200 animate-fade-up"
            [class]="rlaM.isActive
              ? 'text-white bg-white/15'
              : 'text-white/70 hover:text-white hover:bg-white/10'"
            [style.animation-delay]="(i * 60) + 'ms'"
          >
            {{ link.label }}
          </a>
        }
        <div class="mt-8 flex gap-3 animate-fade-up" style="animation-delay: 300ms">
          @if (pb.isAuthenticated()) {
            <a
              [routerLink]="pb.isAdmin() ? '/admin/super' : '/admin/productor'"
              (click)="closeMenu()"
              class="btn-outline border-white/30 text-white hover:bg-white hover:text-hifa-indigo"
            >
              Dashboard
            </a>
          } @else {
            <a routerLink="/login" (click)="closeMenu()" class="btn-ghost text-white hover:bg-white/10">
              Ingresar
            </a>
            <a routerLink="/registro" (click)="closeMenu()" class="btn-primary">
              Registrarse
            </a>
          }
        </div>
      </div>
    }

    <!-- Spacer to compensate fixed navbar height -->
    <div class="h-20"></div>
  `,
})
export class NavbarComponent {
  readonly pb = inject(PocketBaseService);
  private router = inject(Router);

  readonly scrolled    = signal(false);
  readonly forceIndigo = signal(false);
  readonly menuOpen    = signal(false);

  // true cuando hay scroll O estamos en una ruta que requiere navbar sólido
  readonly solid = () => this.scrolled() || this.forceIndigo();

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        const url = e.urlAfterRedirects;
        this.forceIndigo.set(
          /\/marketplace\/producto\//.test(url) || url === '/login'
        );
      });
  }

  readonly navLinks = [
    { path: '/marketplace',  label: 'Catálogo'   },
    { path: '/productores',  label: 'Productores' },
    { path: '/blog',         label: 'Blog'        },
  ];

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 24);
  }

  toggleMenu() { this.menuOpen.update(v => !v); }
  closeMenu()  { this.menuOpen.set(false);       }

  logout() {
    this.pb.logout();
    this.router.navigate(['/']);
  }
}
