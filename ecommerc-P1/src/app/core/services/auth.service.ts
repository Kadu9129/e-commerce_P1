import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, catchError, delay, switchMap } from 'rxjs/operators';
import { User, UserLogin, UserRegister, AuthResponse } from '../../models/user.model';
import { ApiResponse } from '../../models/api.model';
import { LocalDataService } from './local-data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private localDataService = inject(LocalDataService);
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private tokenKey = 'e-commerce-token';
  private userKey = 'e-commerce-user';

  constructor() {
    this.loadUserFromStorage();
  }

  login(credentials: UserLogin): Observable<ApiResponse<AuthResponse>> {
    return this.localDataService.getUserByEmail(credentials.email).pipe(
      delay(500), // Simular delay de rede
      map(user => {
        if (!user) {
          throw new Error('Usuário não encontrado');
        }

        if (user.password !== credentials.password) {
          throw new Error('Senha incorreta');
        }

        if (!user.isActive) {
          throw new Error('Usuário inativo');
        }

        // Gerar token simples (em produção usar JWT)
        const token = this.generateToken(user);
        
        const authResponse: AuthResponse = {
          user: this.sanitizeUser(user),
          token: token
        };

        this.setAuthData(authResponse);

        const response: ApiResponse<AuthResponse> = {
          success: true,
          data: authResponse,
          message: 'Login realizado com sucesso'
        };

        return response;
      }),
      catchError(error => {
        const errorResponse: ApiResponse<AuthResponse> = {
          success: false,
          data: undefined,
          message: error.message || 'Erro ao fazer login',
          errors: [error.message || 'Erro interno']
        };
        return of(errorResponse);
      })
    );
  }

  register(userData: UserRegister): Observable<ApiResponse<AuthResponse>> {
    // Verificar se email já existe
    return this.localDataService.getUserByEmail(userData.email).pipe(
      delay(500), // Simular delay de rede
      switchMap(existingUser => {
        if (existingUser) {
          throw new Error('Email já está em uso');
        }

        // Validações básicas
        if (!userData.email || !userData.password || !userData.name) {
          throw new Error('Dados obrigatórios não fornecidos');
        }

        if (userData.password.length < 6) {
          throw new Error('Senha deve ter pelo menos 6 caracteres');
        }

        // Criar usuário
        return this.localDataService.createUser(userData).pipe(
          map(newUser => {
            const token = this.generateToken(newUser);
            
            const authResponse: AuthResponse = {
              user: this.sanitizeUser(newUser),
              token: token
            };

            this.setAuthData(authResponse);

            const response: ApiResponse<AuthResponse> = {
              success: true,
              data: authResponse,
              message: 'Usuário criado com sucesso'
            };

            return response;
          })
        );
      }),
      catchError(error => {
        const errorResponse: ApiResponse<AuthResponse> = {
          success: false,
          data: undefined,
          message: error.message || 'Erro ao criar usuário',
          errors: [error.message || 'Erro interno']
        };
        return of(errorResponse);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  updateCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    localStorage.setItem(this.userKey, JSON.stringify(this.sanitizeUser(user)));
  }

  private setAuthData(authData: AuthResponse): void {
    localStorage.setItem(this.tokenKey, authData.token);
    localStorage.setItem(this.userKey, JSON.stringify(authData.user));
    this.currentUserSubject.next(authData.user);
  }

  private loadUserFromStorage(): void {
    const token = this.getToken();
    const userStr = localStorage.getItem(this.userKey);
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Erro ao carregar usuário do storage:', error);
        this.logout();
      }
    }
  }

  private generateToken(user: User): string {
    // Token simples para demonstração - em produção usar JWT
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      timestamp: Date.now()
    };
    
    return btoa(JSON.stringify(payload));
  }

  private sanitizeUser(user: User): User {
    // Remove a senha do objeto user para não expor
    const { password, ...sanitizedUser } = user;
    return sanitizedUser as User;
  }

  // Método para validar token (simples)
  validateToken(): Observable<boolean> {
    const token = this.getToken();
    const user = this.getCurrentUser();
    
    if (!token || !user) {
      return of(false);
    }

    try {
      const payload = JSON.parse(atob(token));
      const isValid = payload.userId === user.id && payload.email === user.email;
      
      if (!isValid) {
        this.logout();
      }
      
      return of(isValid);
    } catch (error) {
      this.logout();
      return of(false);
    }
  }

  // Método para atualizar perfil do usuário
  updateProfile(updates: Partial<User>): Observable<ApiResponse<User>> {
    const currentUser = this.getCurrentUser();
    
    if (!currentUser) {
      return throwError(() => ({ 
        success: false, 
        data: undefined, 
        message: 'Usuário não autenticado' 
      }));
    }

    return this.localDataService.updateUser(currentUser.id, updates).pipe(
      map(updatedUser => {
        this.updateCurrentUser(updatedUser);
        
        return {
          success: true,
          data: this.sanitizeUser(updatedUser),
          message: 'Perfil atualizado com sucesso'
        };
      }),
      catchError(error => {
        return of({
          success: false,
          data: undefined,
          message: error.message || 'Erro ao atualizar perfil',
          errors: [error.message || 'Erro interno']
        });
      })
    );
  }

  // Método para verificar permissões
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Admin tem todas as permissões
    if (user.role === 'admin') return true;

    // Adicionar outras verificações de permissão aqui
    return false;
  }
}