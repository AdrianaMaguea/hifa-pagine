import { Component, signal, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { PocketBaseService } from '../../../core/services/pocketbase.service';

// Valida número móvil colombiano: 10 dígitos iniciando en 3
function telefonoColombiano(ctrl: AbstractControl): ValidationErrors | null {
  const val = (ctrl.value ?? '').replace(/\s/g, '');
  return /^3\d{9}$/.test(val) ? null : { telefonoInvalido: true };
}

// Checkbox debe estar marcado
function debeSerVerdadero(ctrl: AbstractControl): ValidationErrors | null {
  return ctrl.value === true ? null : { noAceptado: true };
}

// Al menos una mayúscula y un número
function passwordFuerte(ctrl: AbstractControl): ValidationErrors | null {
  const val = ctrl.value ?? '';
  if (!/[A-Z]/.test(val)) return { sinMayuscula: true };
  if (!/[0-9]/.test(val)) return { sinNumero: true };
  return null;
}

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="min-h-[100dvh] flex -mt-20">

      <!-- Left: form (fondo oscuro para diferenciarse del login) -->
      <div class="flex-1 flex flex-col justify-center px-6 pt-36 pb-16 lg:px-16 xl:px-24 bg-hifa-indigo overflow-y-auto">
        <div class="max-w-sm w-full mx-auto">

          <a routerLink="/" class="inline-block mb-10">
            <img src="assets/logotipo-white.png" alt="HIFA Colombia"
                 class="h-9 opacity-70 hover:opacity-100 transition-opacity duration-200" />
          </a>

          <span class="inline-block text-xs font-medium tracking-widest uppercase text-hifa-gold/80 mb-4">
            Para fungicultores
          </span>
          <h1 class="heading-display text-white text-4xl mb-2">Crea tu cuenta</h1>
          <p class="text-white/70 text-base mb-10 leading-relaxed">
            Registrate gratis y empieza a vender tus Orellanas directamente a consumidores.
          </p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5" novalidate>

            <!-- Nombre -->
            <div>
              <label class="label-field !text-white/60" for="nombre">Nombre completo</label>
              <input
                id="nombre"
                type="text"
                formControlName="nombre"
                placeholder="Tu nombre o nombre del cultivo"
                class="input-field !bg-white/10 !border-white/15 !text-white placeholder:!text-white/30 focus:!border-hifa-gold/60"
                [class.!border-red-400]="campoError('nombre')"
                autocomplete="name"
              />
              @if (campoError('nombre')) {
                <p class="text-red-400 text-xs mt-1.5">
                  @if (form.get('nombre')?.hasError('required')) { Campo requerido. }
                  @else if (form.get('nombre')?.hasError('minlength')) { Minimo 3 caracteres. }
                </p>
              }
            </div>

            <!-- Email -->
            <div>
              <label class="label-field !text-white/60" for="email">Correo electronico</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="tu@correo.com"
                class="input-field !bg-white/10 !border-white/15 !text-white placeholder:!text-white/30 focus:!border-hifa-gold/60"
                [class.!border-red-400]="campoError('email')"
                autocomplete="email"
              />
              @if (campoError('email')) {
                <p class="text-red-400 text-xs mt-1.5">
                  @if (form.get('email')?.hasError('required')) { Campo requerido. }
                  @else { Ingresa un correo electronico valido. }
                </p>
              }
            </div>

            <!-- Teléfono -->
            <div>
              <label class="label-field !text-white/60" for="telefono">Numero de celular</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm select-none">+57</span>
                <input
                  id="telefono"
                  type="tel"
                  formControlName="telefono"
                  placeholder="3001234567"
                  class="input-field !bg-white/10 !border-white/15 !text-white placeholder:!text-white/30 focus:!border-hifa-gold/60 !pl-12"
                  [class.!border-red-400]="campoError('telefono')"
                  autocomplete="tel"
                  maxlength="10"
                />
              </div>
              @if (campoError('telefono')) {
                <p class="text-red-400 text-xs mt-1.5">
                  @if (form.get('telefono')?.hasError('required')) { Campo requerido. }
                  @else { Ingresa un celular colombiano valido (10 digitos, inicia en 3). }
                </p>
              }
            </div>

            <!-- Contraseña -->
            <div>
              <label class="label-field !text-white/60" for="password">Contrasena</label>
              <input
                id="password"
                type="password"
                formControlName="password"
                placeholder="Minimo 8 caracteres"
                class="input-field !bg-white/10 !border-white/15 !text-white placeholder:!text-white/30 focus:!border-hifa-gold/60"
                [class.!border-red-400]="campoError('password')"
                autocomplete="new-password"
              />
              @if (campoError('password')) {
                <p class="text-red-400 text-xs mt-1.5">
                  @if (form.get('password')?.hasError('required')) { Campo requerido. }
                  @else if (form.get('password')?.hasError('minlength')) { Minimo 8 caracteres. }
                  @else if (form.get('password')?.hasError('sinMayuscula')) { Debe incluir al menos una letra mayuscula. }
                  @else if (form.get('password')?.hasError('sinNumero')) { Debe incluir al menos un numero. }
                </p>
              }

              <!-- Indicador de fuerza -->
              @if (form.get('password')?.value) {
                <div class="flex gap-1 mt-2">
                  @for (n of [1,2,3]; track n) {
                    <div class="flex-1 h-1 rounded-full transition-colors duration-300"
                         [class]="fuerzaPassword() >= n ? fuerzaColor() : 'bg-white/10'">
                    </div>
                  }
                </div>
                <p class="text-[10px] mt-1 transition-colors duration-300" [class]="fuerzaColor()">
                  {{ fuerzaLabel() }}
                </p>
              }
            </div>

            <!-- Términos y condiciones -->
            <div>
              <label class="flex items-start gap-3 cursor-pointer group">
                <div class="relative mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    formControlName="terminos"
                    class="sr-only peer"
                  />
                  <div class="w-5 h-5 rounded border-2 transition-all duration-200
                              border-white/25 bg-white/10 peer-checked:bg-hifa-gold peer-checked:border-hifa-gold
                              group-hover:border-white/50"
                       [class.!border-red-400]="campoError('terminos')">
                  </div>
                  <svg class="absolute inset-0 w-5 h-5 text-hifa-indigo scale-0 peer-checked:scale-100
                              transition-transform duration-200 pointer-events-none"
                       fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <span class="text-xs text-white/60 leading-relaxed">
                  Acepto los
                  <a href="#" class="text-hifa-gold hover:text-hifa-gold/70 underline underline-offset-2 transition-colors duration-200">
                    terminos y condiciones
                  </a>
                  y la
                  <a href="#" class="text-hifa-gold hover:text-hifa-gold/70 underline underline-offset-2 transition-colors duration-200">
                    politica de privacidad
                  </a>
                  de HIFA Colombia.
                </span>
              </label>
              @if (campoError('terminos')) {
                <p class="text-red-400 text-xs mt-1.5 pl-8">Debes aceptar los terminos para continuar.</p>
              }
            </div>

            <!-- Error global -->
            @if (errorMsg()) {
              <div class="rounded-xl bg-red-900/40 border border-red-500/30 px-4 py-3 text-red-300 text-sm animate-scale-in">
                {{ errorMsg() }}
              </div>
            }

            @if (exitoso()) {
              <div class="rounded-xl bg-green-900/40 border border-green-500/30 px-4 py-3 text-green-300 text-sm animate-scale-in">
                Cuenta creada. Redirigiendo a tu dashboard...
              </div>
            }

            <button
              type="submit"
              [disabled]="submitting() || exitoso()"
              class="btn-primary w-full justify-center py-3.5 text-sm
                     disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              @if (submitting()) {
                <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Registrando...
              } @else {
                Crear cuenta gratuita
              }
            </button>

            <p class="text-xs text-white/40 text-center leading-relaxed">
              Tu cuenta sera revisada antes de aparecer en el directorio publico.
            </p>
          </form>

          <p class="text-center text-sm text-white/50 mt-8">
            Ya tienes cuenta?
            <a routerLink="/login" class="text-hifa-gold hover:text-hifa-gold/70 font-medium transition-colors duration-200">
              Ingresar
            </a>
          </p>
        </div>
      </div>

      <!-- Right: image (bg-hifa-navy para diferenciarse del login que usa bg-hifa-indigo) -->
      <div class="hidden lg:flex lg:flex-1 relative bg-hifa-navy overflow-hidden">
        <img
          src="https://picsum.photos/seed/pleurotus-fresh-harvest/800/1000"
          alt="Cosecha de Pleurotus"
          class="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-hifa-navy/70 to-transparent"></div>
        <div class="relative flex flex-col justify-end p-16">
          <div class="space-y-6">
            @for (benefit of benefits; track benefit.title) {
              <div class="flex items-start gap-4">
                <div class="w-8 h-8 rounded-full bg-hifa-gold/20 flex items-center justify-center shrink-0 mt-0.5">
                  <svg class="w-4 h-4 text-hifa-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <div>
                  <p class="text-white font-medium text-sm">{{ benefit.title }}</p>
                  <p class="text-white/50 text-xs mt-0.5">{{ benefit.desc }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RegistroComponent {
  private fb    = inject(FormBuilder);
  private pbSvc = inject(PocketBaseService);
  private router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMsg   = signal('');
  readonly exitoso    = signal(false);

  readonly form = this.fb.group({
    nombre:   ['', [Validators.required, Validators.minLength(3)]],
    email:    ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, telefonoColombiano]],
    password:  ['', [Validators.required, Validators.minLength(8), passwordFuerte]],
    terminos:  [false, debeSerVerdadero],
  });

  readonly benefits = [
    { title: 'Cero comisiones',        desc: 'El precio es tuyo, los pedidos van directo a tu WhatsApp.' },
    { title: 'Perfil verificado',      desc: 'Revisamos cada cuenta para garantizar confianza en la red.' },
    { title: 'Actualizacion de stock', desc: 'Puedes actualizar tu disponibilidad cada semana.' },
  ];

  campoError(campo: string): boolean {
    const ctrl = this.form.get(campo);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  fuerzaPassword(): number {
    const val = this.form.get('password')?.value ?? '';
    let score = 0;
    if (val.length >= 8)        score++;
    if (/[A-Z]/.test(val))      score++;
    if (/[0-9]/.test(val))      score++;
    return score;
  }

  fuerzaColor(): string {
    return ['text-red-400', 'text-yellow-400', 'text-green-400'][this.fuerzaPassword() - 1] ?? 'text-red-400';
  }

  fuerzaLabel(): string {
    return ['Débil', 'Media', 'Fuerte'][this.fuerzaPassword() - 1] ?? 'Débil';
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMsg.set('');

    try {
      const { email, password, nombre } = this.form.value;
      await this.pbSvc.register(email!, password!, nombre!);
      this.exitoso.set(true);
      setTimeout(() => this.router.navigate(['/admin/productor']), 1200);
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? '';
      this.errorMsg.set(
        msg.includes('email') || msg.includes('unique')
          ? 'Este correo ya esta registrado.'
          : 'Error al crear la cuenta. Intenta de nuevo.'
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
