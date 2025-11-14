import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ServicoAutenticacao } from '@core/services';
import { RegistroUsuario, RespostaAutenticacao } from '@models/usuario.model';
import { ApiResponse } from '@models/resposta-api.model';
import { CustomerLayoutComponent } from '../../../shared/components/customer-layout.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="register-container">
        <div class="register-card">
          <h2>Criar Conta</h2>
          
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="nome">Nome Completo:</label>
            <input 
              type="text" 
              id="nome" 
              formControlName="nome"
              [class.error]="registerForm.get('nome')?.invalid && registerForm.get('nome')?.touched"
            >
            <div class="error-message" *ngIf="registerForm.get('nome')?.invalid && registerForm.get('nome')?.touched">
              Nome é obrigatório
            </div>
          </div>

          <div class="form-group">
            <label for="email">E-mail:</label>
            <input 
              type="email" 
              id="email" 
              formControlName="email"
              [class.error]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
            >
            <div class="error-message" *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
              <span *ngIf="registerForm.get('email')?.errors?.['required']">E-mail é obrigatório</span>
              <span *ngIf="registerForm.get('email')?.errors?.['email']">E-mail inválido</span>
            </div>
          </div>

          <div class="form-group">
            <label for="senha">Senha:</label>
            <input 
              type="password" 
              id="senha" 
              formControlName="senha"
              [class.error]="registerForm.get('senha')?.invalid && registerForm.get('senha')?.touched"
            >
            <div class="error-message" *ngIf="registerForm.get('senha')?.invalid && registerForm.get('senha')?.touched">
              Senha deve ter pelo menos 6 caracteres
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            class="btn-primary"
            [disabled]="registerForm.invalid || isLoading"
          >
            {{ isLoading ? 'Criando conta...' : 'Criar Conta' }}
          </button>
        </form>

        <div class="login-link">
          <p>Já tem conta? <a routerLink="/login">Entrar</a></p>
        </div>
        </div>
      </div>
    </app-customer-layout>
  `,
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private servicoAutenticacao: ServicoAutenticacao,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      nome: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const userData: RegistroUsuario = this.registerForm.value as RegistroUsuario;
      this.servicoAutenticacao.registrar(userData).subscribe({
        next: (response: ApiResponse<RespostaAutenticacao>) => {
          if (response.success) {
            this.router.navigate(['/']);
          } else {
            this.errorMessage = response.message || 'Erro ao criar conta';
          }
          this.isLoading = false;
        },
        error: (error: any) => {
          this.errorMessage = 'Erro ao criar conta. Tente novamente.';
          this.isLoading = false;
          console.error('Erro no registro:', error);
        }
      });
    }
  }
}