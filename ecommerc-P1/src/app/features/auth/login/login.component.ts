import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ServicoAutenticacao } from '@core/services';
import { LoginUsuario, RespostaAutenticacao } from '@models/usuario.model';
import { ApiResponse } from '@models/resposta-api.model';
import { CustomerLayoutComponent } from '../../../shared/components/customer-layout.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="login-container">
        <div class="login-card">
          <h2>Entrar</h2>
          
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Email:</label>
            <input 
              type="email" 
              id="email" 
              formControlName="email"
              [class.error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
            >
            <div class="error-message" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
              Email válido é obrigatório
            </div>
          </div>

          <div class="form-group">
            <label for="senha">Senha:</label>
            <input 
              type="password" 
              id="senha" 
              formControlName="senha"
              [class.error]="loginForm.get('senha')?.invalid && loginForm.get('senha')?.touched"
            >
            <div class="error-message" *ngIf="loginForm.get('senha')?.invalid && loginForm.get('senha')?.touched">
              Senha é obrigatória
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            class="btn-primary"
            [disabled]="loginForm.invalid || isLoading"
          >
            {{ isLoading ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <div class="register-link">
          <p>Não tem conta? <a routerLink="/register">Cadastre-se</a></p>
        </div>
        </div>
      </div>
    </app-customer-layout>
  `,
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private servicoAutenticacao: ServicoAutenticacao,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const credentials: LoginUsuario = this.loginForm.value as LoginUsuario;
      this.servicoAutenticacao.login(credentials).subscribe({
        next: (response: ApiResponse<RespostaAutenticacao>) => {
          if (response.success) {
            this.router.navigate(['/']);
          } else {
            this.errorMessage = response.message || 'Erro ao fazer login';
          }
          this.isLoading = false;
        },
        error: (error: any) => {
          this.errorMessage = 'Erro ao fazer login. Verifique suas credenciais.';
          this.isLoading = false;
          console.error('Erro no login:', error);
        }
      });
    }
  }
}