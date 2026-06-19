import { Component, signal, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PocketBaseService } from '../../../core/services/pocketbase.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="min-h-[100dvh] bg-hifa-cream flex -mt-20">

      <!-- Left: form panel -->
      <div class="flex-1 flex flex-col justify-center px-6 pt-36 pb-16 lg:px-16 xl:px-24">
        <div class="max-w-sm w-full mx-auto">

          <a routerLink="/" class="inline-block mb-10">
            <img src="assets/logotipo-white.png" alt="HIFA Colombia"
                 class="h-9 brightness-0 opacity-70 hover:opacity-100 transition-opacity duration-200" />
          </a>

          <h1 class="heading-display text-hifa-indigo text-4xl mb-2">Bienvenido</h1>
          <p class="text-hifa-muted text-base mb-10">
            Ingresa a tu cuenta de fungicultor para gestionar tus productos.
          </p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5" novalidate>

            <div>
              <label class="label-field" for="email">Correo electronico</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="tu@correo.com"
                class="input-field"
                [class.border-red-400]="emailError()"
                autocomplete="email"
              />
              @if (emailError()) {
                <p class="text-red-500 text-xs mt-1.5">Ingresa un correo valido.</p>
              }
            </div>

            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="label-field !mb-0" for="password">Contrasena</label>
                <a href="#" class="text-xs text-hifa-blue hover:text-hifa-blue/70 transition-colors duration-200">
                  Olvidaste tu contrasena?
                </a>
              </div>
              <input
                id="password"
                type="password"
                formControlName="password"
                placeholder="Minimo 8 caracteres"
                class="input-field"
                [class.border-red-400]="passError()"
                autocomplete="current-password"
              />
            </div>

            <!-- Global error message -->
            @if (errorMsg()) {
              <div class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm animate-scale-in">
                {{ errorMsg() }}
              </div>
            }

            <button
              type="submit"
              [disabled]="submitting()"
              class="btn-primary w-full justify-center py-3.5 text-sm
                     disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              @if (submitting()) {
                <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Ingresando...
              } @else {
                Ingresar
              }
            </button>
          </form>

          <p class="text-center text-sm text-hifa-muted mt-8">
            No tienes cuenta?
            <a routerLink="/registro" class="text-hifa-blue hover:text-hifa-blue/70 font-medium transition-colors duration-200">
              Registrate aqui
            </a>
          </p>
        </div>
      </div>

      <!-- Right: image panel (hidden on mobile) -->
      <div class="hidden lg:flex lg:flex-1 relative bg-hifa-indigo overflow-hidden">
        <img
          src="https://picsum.photos/seed/mushroom-farm-interior/800/1000"
          alt="Cultivo de hongos"
          class="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-hifa-indigo/60 to-transparent"></div>
        <div class="relative flex flex-col justify-end p-16">
          <p class="font-display italic text-hifa-gold text-2xl mb-3">Ideas, Grown Together.</p>
          <p class="text-white/60 text-base leading-relaxed max-w-sm">
            Gestiona tu catalogo, actualiza tu stock semanal y conecta con compradores
            en todo Colombia.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private pbSvc  = inject(PocketBaseService);
  private router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMsg   = signal('');

  readonly form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly emailError = () =>
    this.form.get('email')?.invalid && this.form.get('email')?.touched;
  readonly passError = () =>
    this.form.get('password')?.invalid && this.form.get('password')?.touched;

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMsg.set('');

    try {
      const { email, password } = this.form.value;
      await this.pbSvc.login(email!, password!);
      const dest = this.pbSvc.isAdmin() ? '/admin/super' : '/admin/productor';
      this.router.navigate([dest]);
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? '';
      this.errorMsg.set(
        msg.includes('credentials') || msg.includes('400')
          ? 'Correo o contrasena incorrectos.'
          : 'Error al ingresar. Intenta de nuevo.'
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
