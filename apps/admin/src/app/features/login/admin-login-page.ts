import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAlertCircle,
  LucideArrowRight,
  LucideLock,
  LucideMail,
} from '@lucide/angular';
import { AdminAuthService } from '../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [
    FormsModule,
    LucideLock,
    LucideMail,
    LucideAlertCircle,
    LucideArrowRight,
  ],
  template: `
    <div class="flex min-h-screen items-center justify-center bg-brand-blush px-4 py-12">
      <div class="w-full max-w-md bg-white border-t-4 border-brand-pink px-6 py-12 sm:px-12">
        <div class="flex flex-col items-center text-center">
          <img src="/wordmark.svg" width="218" height="31" alt="Pro Fashion" />
          <h1 class="mt-9 text-sm font-bold uppercase tracking-[.23em]">Admin sign in</h1>
          <p class="mt-3 text-xs text-neutral-500">Manage orders, products and deliveries.</p>
        </div>

        @if (error(); as err) {
          <div
            role="alert"
            class="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-800"
          >
            <svg lucideAlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true"></svg>
            <span>{{ err }}</span>
          </div>
        }

        <form (ngSubmit)="onSubmit()" novalidate class="mt-6 space-y-4">
          <div>
            <label for="admin-login-email" class="block text-xs font-medium text-neutral-800">
              Admin Email
            </label>
            <div class="relative mt-1.5">
              <svg
                lucideMail
                class="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500"
                aria-hidden="true"
              ></svg>
              <input
                id="admin-login-email"
                name="email"
                type="email"
                inputmode="email"
                autocomplete="username"
                spellcheck="false"
                required
                [(ngModel)]="email"
                placeholder="you@example.com"
                class="w-full border-b border-neutral-200 bg-white py-2.5 pl-9 pr-3 text-sm text-brand-ink placeholder-neutral-500 transition focus:border-brand-primary"
              />
            </div>
          </div>

          <div>
            <label for="admin-login-password" class="block text-xs font-medium text-neutral-800">
              Password
            </label>
            <div class="relative mt-1.5">
              <svg
                lucideLock
                class="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500"
                aria-hidden="true"
              ></svg>
              <input
                id="admin-login-password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                [(ngModel)]="password"
                placeholder="••••••••••••"
                class="w-full border-b border-neutral-200 bg-white py-2.5 pl-9 pr-3 text-sm text-brand-ink placeholder-neutral-500 transition focus:border-brand-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            [disabled]="submitting()"
            class="group relative mt-2 flex w-full items-center justify-center gap-2 bg-brand-ink px-4 py-3 text-xs uppercase tracking-[.18em] font-semibold text-white transition hover:bg-brand-primary disabled:opacity-50 cursor-pointer"
          >
            @if (submitting()) {
              <span class="flex items-center gap-2">
                <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                <span>Signing in...</span>
              </span>
            } @else {
              <span>Sign in</span>
              <svg
                lucideArrowRight
                class="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              ></svg>
            }
          </button>
        </form>
      </div>
    </div>
  `,
})
export class AdminLoginPageComponent {
  private readonly auth = inject(AdminAuthService);
  private readonly router = inject(Router);

  protected email = '';
  protected password = '';
  protected readonly error = signal<string | null>(null);
  protected readonly submitting = signal(false);

  protected async onSubmit(): Promise<void> {
    if (!this.email.trim()) {
      this.error.set('Administrator email is required.');
      document.getElementById('admin-login-email')?.focus();
      return;
    }
    if (!this.password) {
      this.error.set('Password is required.');
      document.getElementById('admin-login-password')?.focus();
      return;
    }

    this.error.set(null);
    this.submitting.set(true);
    try {
      const result = await this.auth.login(this.email, this.password);
      if (result.success) {
        await this.router.navigate(['/']);
      } else {
        this.error.set(result.error || 'Login failed. Please check your credentials.');
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
