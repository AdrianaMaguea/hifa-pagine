import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { PocketBaseService } from '../../../core/services/pocketbase.service';
import { Producto, Productor, CATEGORIAS, DEPARTAMENTOS } from '../../../core/models/models';

type DashTab = 'perfil' | 'productos';

@Component({
  selector: 'app-producer-dashboard',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, FormsModule, DecimalPipe],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream flex">

      <!-- Sidebar -->
      <aside class="hidden lg:flex flex-col w-60 bg-hifa-indigo shrink-0 pt-24 pb-8">
        <div class="px-5 mb-8">
          <img src="assets/logotipo-white.png" alt="HIFA" class="h-8 w-auto" />
          <p class="text-white/40 text-xs mt-2">Panel Fungicultor</p>
        </div>
        <nav class="flex-1 px-3 space-y-0.5">
          @for (item of tabs; track item.key) {
            <button
              (click)="tabActivo.set(item.key)"
              class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 text-left"
              [class]="tabActivo() === item.key
                ? 'bg-white/12 text-white font-medium'
                : 'text-white/50 hover:bg-white/6 hover:text-white/80'"
            >
              <span>{{ item.icon }}</span> {{ item.label }}
            </button>
          }
        </nav>
        <div class="px-5">
          <button (click)="logout()" class="text-xs text-white/40 hover:text-white/60 transition-colors duration-200">
            Cerrar sesion
          </button>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 min-w-0 overflow-auto">
        <!-- Header -->
        <div class="sticky top-0 z-10 bg-hifa-cream/90 backdrop-blur-md border-b border-hifa-indigo/8 px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 class="text-hifa-indigo font-medium">
            {{ getTabLabel() }}
          </h1>
          <div class="flex items-center gap-3 lg:hidden">
            @for (t of tabs; track t.key) {
              <button
                (click)="tabActivo.set(t.key)"
                class="text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                [class]="tabActivo() === t.key
                  ? 'bg-hifa-indigo text-white border-hifa-indigo'
                  : 'border-hifa-indigo/20 text-hifa-indigo'"
              >{{ t.label }}</button>
            }
          </div>
        </div>

        <div class="px-6 lg:px-8 py-8 max-w-4xl">

          <!-- ── PERFIL tab ────────────────────────────────────────────── -->
          @if (tabActivo() === 'perfil') {
            <div class="card-shell">
              <div class="card-inner p-8">
                <div class="flex items-center gap-4 mb-8">
                  <div class="w-16 h-16 rounded-full bg-hifa-indigo/10 flex items-center justify-center text-2xl font-display font-bold text-hifa-indigo">
                    {{ iniciales() }}
                  </div>
                  <div>
                    <p class="font-display font-semibold text-hifa-indigo text-xl">
                      {{ pbSvc.currentUser()?.['nombre'] ?? 'Productor' }}
                    </p>
                    <p class="text-hifa-muted text-sm">{{ pbSvc.currentUser()?.['email'] }}</p>
                  </div>
                </div>

                <form [formGroup]="perfilForm" (ngSubmit)="guardarPerfil()" class="space-y-5">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label class="label-field">Nombre del cultivo</label>
                      <input type="text" formControlName="nombre" class="input-field" placeholder="Ej: Cultivos Las Orellanas" />
                    </div>
                    <div>
                      <label class="label-field">Telefono / WhatsApp</label>
                      <input type="tel" formControlName="telefono" class="input-field" placeholder="+573001234567" />
                    </div>
                    <div>
                      <label class="label-field">Departamento</label>
                      <select formControlName="departamento" class="input-field">
                        <option value="">Selecciona departamento</option>
                        @for (dep of departamentos; track dep) {
                          <option [value]="dep">{{ dep }}</option>
                        }
                      </select>
                    </div>
                    <div>
                      <label class="label-field">Municipio</label>
                      <input type="text" formControlName="municipio" class="input-field" placeholder="Tu municipio" />
                    </div>
                  </div>
                  <div>
                    <label class="label-field">Descripcion de tu cultivo</label>
                    <textarea formControlName="descripcion" rows="4" class="input-field resize-none"
                              placeholder="Cuenta como cultivas, que tecnicas usas, tu experiencia..."></textarea>
                  </div>

                  @if (perfilExitoso()) {
                    <div class="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-green-700 text-sm animate-scale-in">
                      Perfil guardado correctamente.
                    </div>
                  }
                  @if (perfilError()) {
                    <div class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-600 text-sm animate-scale-in">
                      Error al guardar. Intenta de nuevo.
                    </div>
                  }

                  <button
                    type="submit"
                    [disabled]="guardandoPerfil()"
                    class="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    @if (guardandoPerfil()) {
                      <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    }
                    Guardar perfil
                  </button>
                </form>
              </div>
            </div>
          }

          <!-- ── PRODUCTOS tab ─────────────────────────────────────────── -->
          @if (tabActivo() === 'productos') {
            <div class="flex items-center justify-between mb-6">
              <div>
                <p class="text-hifa-muted text-sm">{{ misProductos().length }} productos publicados</p>
              </div>
              <button
                (click)="abrirModalProducto(null)"
                class="btn-primary text-sm"
              >
                + Nuevo producto
              </button>
            </div>

            @if (loadingProductos()) {
              <div class="space-y-4">
                @for (_ of [1,2,3]; track $index) {
                  <div class="skeleton h-24 rounded-2xl"></div>
                }
              </div>
            } @else if (misProductos().length === 0) {
              <div class="text-center py-20 card-shell">
                <div class="card-inner py-16 px-8">
                  <div class="w-14 h-14 rounded-full bg-hifa-indigo/8 flex items-center justify-center mx-auto mb-4">
                    <svg class="w-7 h-7 text-hifa-indigo/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                        d="M12 4v16m8-8H4"/>
                    </svg>
                  </div>
                  <p class="font-display font-semibold text-hifa-indigo text-xl mb-2">Aun no tienes productos</p>
                  <p class="text-hifa-muted text-sm mb-6">Agrega tu primera variedad de Orellanas para comenzar a vender.</p>
                  <button (click)="abrirModalProducto(null)" class="btn-primary">
                    Agregar mi primer producto
                  </button>
                </div>
              </div>
            } @else {
              <div class="space-y-4">
                @for (p of misProductos(); track p.id) {
                  <div class="card-shell">
                    <div class="card-inner flex items-center gap-4 p-4">
                      <img
                        [src]="p.imagen
                          ? pbSvc.getFileUrl('productos', p.id, p.imagen)
                          : 'https://picsum.photos/seed/hifa-prod-' + p.id + '/120/120'"
                        [alt]="p.nombre"
                        class="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-0.5">
                          <p class="font-medium text-hifa-indigo truncate">{{ p.nombre }}</p>
                          <span
                            class="text-xs px-2 py-0.5 rounded-full shrink-0"
                            [class]="p.is_approved
                              ? 'bg-green-100 text-green-700'
                              : 'bg-hifa-gold/20 text-hifa-indigo'"
                          >
                            {{ p.is_approved ? 'Publicado' : 'En revision' }}
                          </span>
                        </div>
                        <p class="text-hifa-muted text-xs">
                          $ {{ p.precio | number:'1.0-0' }}/{{ p.unidad }} - Stock: {{ p.stock }} {{ p.unidad }}
                        </p>
                      </div>
                      <div class="flex gap-2 shrink-0">
                        <button
                          (click)="abrirModalProducto(p)"
                          class="p-2 rounded-lg hover:bg-hifa-indigo/8 text-hifa-muted hover:text-hifa-indigo transition-all duration-200"
                          title="Editar"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round"
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                          </svg>
                        </button>
                        <button
                          (click)="confirmarEliminar(p.id)"
                          class="p-2 rounded-lg hover:bg-red-50 text-hifa-muted hover:text-red-500 transition-all duration-200"
                          title="Eliminar"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          }
        </div>
      </main>
    </div>

    <!-- Modal: crear / editar producto -->
    @if (modalAbierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        (click)="cerrarModal()"
      >
        <div
          class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto animate-scale-in"
          (click)="$event.stopPropagation()"
        >
          <div class="sticky top-0 bg-white border-b border-hifa-indigo/8 px-6 py-4 flex items-center justify-between">
            <h3 class="font-display font-semibold text-hifa-indigo text-lg">
              {{ productoEditando() ? 'Editar producto' : 'Nuevo producto' }}
            </h3>
            <button (click)="cerrarModal()" class="p-1.5 rounded-lg hover:bg-hifa-indigo/8 text-hifa-muted transition-colors duration-200">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form [formGroup]="productoForm" (ngSubmit)="guardarProducto()" class="p-6 space-y-5">
            <div>
              <label class="label-field">Nombre del producto</label>
              <input type="text" formControlName="nombre" class="input-field" placeholder="Ej: Orellanas Frescas Blancas" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label-field">Categoria</label>
                <select formControlName="categoria" class="input-field">
                  @for (cat of categorias; track cat.value) {
                    <option [value]="cat.value">{{ cat.label }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="label-field">Unidad</label>
                <select formControlName="unidad" class="input-field">
                  <option value="kg">Kilogramo (kg)</option>
                  <option value="lb">Libra (lb)</option>
                  <option value="bandeja">Bandeja</option>
                  <option value="unidad">Unidad</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label-field">Precio ($COP)</label>
                <input type="number" formControlName="precio" class="input-field" placeholder="0" min="0" />
              </div>
              <div>
                <label class="label-field">Stock disponible</label>
                <input type="number" formControlName="stock" class="input-field" placeholder="0" min="0" />
              </div>
            </div>

            <div>
              <label class="label-field">Descripcion</label>
              <textarea formControlName="descripcion" rows="3" class="input-field resize-none"
                        placeholder="Describe tu producto: sabor, textura, como se cosecha..."></textarea>
            </div>

            <!-- Imagen (solo referencia de filename; en produccion se subiria con FileReader) -->
            <div>
              <label class="label-field">Imagen (URL de referencia en desarrollo)</label>
              <input type="text" formControlName="imagen" class="input-field" placeholder="Nombre del archivo de imagen" />
              <p class="text-hifa-muted text-xs mt-1">En produccion sube la imagen directamente.</p>
            </div>

            @if (productoError()) {
              <div class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-600 text-sm">
                Error al guardar el producto. Intenta de nuevo.
              </div>
            }

            <div class="flex gap-3 pt-2">
              <button
                type="submit"
                [disabled]="guardandoProducto()"
                class="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed"
              >
                @if (guardandoProducto()) {
                  <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                }
                {{ productoEditando() ? 'Actualizar' : 'Publicar' }}
              </button>
              <button type="button" (click)="cerrarModal()" class="btn-ghost">Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class ProducerDashboardComponent implements OnInit {
  readonly pbSvc  = inject(PocketBaseService);
  private fb      = inject(FormBuilder);
  private router  = inject(Router);

  readonly tabActivo       = signal<DashTab>('perfil');

  readonly tabs = [
    { key: 'perfil'    as DashTab, label: 'Mi Perfil',   icon: '👤' },
    { key: 'productos' as DashTab, label: 'Mis Productos', icon: '🍄' },
  ];

  getTabLabel(): string {
    return this.tabs.find(t => t.key === this.tabActivo())?.label ?? '';
  }
  readonly misProductos    = signal<Producto[]>([]);
  readonly miPerfil        = signal<Productor | null>(null);
  readonly loadingProductos = signal(true);
  readonly modalAbierto    = signal(false);
  readonly productoEditando = signal<Producto | null>(null);
  readonly guardandoPerfil  = signal(false);
  readonly guardandoProducto = signal(false);
  readonly perfilExitoso   = signal(false);
  readonly perfilError     = signal(false);
  readonly productoError   = signal(false);

  readonly categorias  = CATEGORIAS;
  readonly departamentos = DEPARTAMENTOS;

  readonly perfilForm = this.fb.group({
    nombre:      ['', Validators.required],
    telefono:    ['', Validators.required],
    whatsapp:    [''],
    departamento: ['', Validators.required],
    municipio:   ['', Validators.required],
    descripcion: [''],
  });

  readonly productoForm = this.fb.group({
    nombre:      ['', Validators.required],
    descripcion: [''],
    precio:      [0, [Validators.required, Validators.min(1)]],
    unidad:      ['kg'],
    stock:       [0, Validators.min(0)],
    categoria:   ['orellana_blanca'],
    imagen:      [''],
  });

  readonly iniciales = () => {
    const n = this.pbSvc.currentUser()?.['nombre'] ?? '';
    return n.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  async ngOnInit() {
    await Promise.all([this.cargarPerfil(), this.cargarProductos()]);
  }

  async cargarPerfil() {
    try {
      const perfil = await this.pbSvc.getMiPerfilProductor();
      this.miPerfil.set(perfil);
      if (perfil) {
        this.perfilForm.patchValue({
          nombre:       perfil.nombre,
          telefono:     perfil.telefono,
          whatsapp:     perfil.whatsapp ?? '',
          departamento: perfil.departamento,
          municipio:    perfil.municipio,
          descripcion:  perfil.descripcion ?? '',
        });
      }
    } catch { /* sin backend */ }
  }

  async cargarProductos() {
    try {
      const result = await this.pbSvc.getMisProductos();
      this.misProductos.set(result.items);
    } catch { /* sin backend */ }
    finally { this.loadingProductos.set(false); }
  }

  async guardarPerfil() {
    if (this.perfilForm.invalid) { this.perfilForm.markAllAsTouched(); return; }
    this.guardandoPerfil.set(true);
    this.perfilExitoso.set(false);
    this.perfilError.set(false);

    try {
      const data = {
        ...this.perfilForm.value,
        user: this.pbSvc.currentUser()?.id,
      };
      const updated = await this.pbSvc.upsertPerfilProductor(
        this.miPerfil()?.id ?? null,
        data as Record<string, unknown>
      );
      this.miPerfil.set(updated);
      this.perfilExitoso.set(true);
      setTimeout(() => this.perfilExitoso.set(false), 3000);
    } catch {
      this.perfilError.set(true);
    } finally {
      this.guardandoPerfil.set(false);
    }
  }

  abrirModalProducto(producto: Producto | null) {
    this.productoEditando.set(producto);
    if (producto) {
      this.productoForm.patchValue({
        nombre:      producto.nombre,
        descripcion: producto.descripcion ?? '',
        precio:      producto.precio,
        unidad:      producto.unidad,
        stock:       producto.stock,
        categoria:   producto.categoria,
        imagen:      producto.imagen ?? '',
      });
    } else {
      this.productoForm.reset({ unidad: 'kg', categoria: 'orellana_blanca', precio: 0, stock: 0 });
    }
    this.modalAbierto.set(true);
    this.productoError.set(false);
  }

  cerrarModal() {
    this.modalAbierto.set(false);
    this.productoEditando.set(null);
  }

  async guardarProducto() {
    if (this.productoForm.invalid) { this.productoForm.markAllAsTouched(); return; }
    this.guardandoProducto.set(true);
    this.productoError.set(false);

    try {
      const perfilId = this.miPerfil()?.id;
      const data = {
        ...this.productoForm.value,
        productor: perfilId,
        is_approved: false, // siempre va a revision
      } as Record<string, unknown>;

      const editando = this.productoEditando();
      if (editando) {
        const updated = await this.pbSvc.actualizarProducto(editando.id, data);
        this.misProductos.update(list => list.map(p => p.id === editando.id ? updated : p));
      } else {
        const fd = new FormData();
        Object.entries(data).forEach(([k, v]) => { if (v != null) fd.append(k, String(v)); });
        const created = await this.pbSvc.crearProducto(fd);
        this.misProductos.update(list => [...list, created]);
      }
      this.cerrarModal();
    } catch {
      this.productoError.set(true);
    } finally {
      this.guardandoProducto.set(false);
    }
  }

  async confirmarEliminar(id: string) {
    if (!confirm('Eliminar este producto? Esta accion no se puede deshacer.')) return;
    try {
      await this.pbSvc.eliminarProducto(id);
      this.misProductos.update(list => list.filter(p => p.id !== id));
    } catch { /* toast */ }
  }

  logout() {
    this.pbSvc.logout();
    this.router.navigate(['/login']);
  }
}
