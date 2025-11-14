import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Usuario, LoginUsuario, RegistroUsuario, RespostaAutenticacao } from '../../models/usuario.model';
import { ApiResponse, RespostaApi } from '../../models/resposta-api.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicoAutenticacao {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/autenticacao`;
  
  private usuarioAtualSubject = new BehaviorSubject<Usuario | null>(null);
  public usuarioAtual$ = this.usuarioAtualSubject.asObservable();
  
  private tokenKey = 'e-commerce-token';
  private userKey = 'e-commerce-user';

  constructor() {
    this.carregarUsuarioDoStorage();
  }

  login(credenciais: LoginUsuario): Observable<ApiResponse<RespostaAutenticacao>> {
    const loginDto = {
      email: credenciais.email,
      senha: credenciais.senha
    };

    return this.http.post<RespostaApi<RespostaAutenticacao>>(`${this.apiUrl}/login`, loginDto).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.definirDadosAutenticacao(response.dados);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro no login:', error);
        return throwError(() => ({
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao fazer login',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        }));
      })
    );
  }

  registrar(dadosUsuario: RegistroUsuario): Observable<ApiResponse<RespostaAutenticacao>> {
    const registerDto = {
      email: dadosUsuario.email,
      senha: dadosUsuario.senha,
      nome: dadosUsuario.nome,
      telefone: dadosUsuario.telefone || null,
      endereco: dadosUsuario.endereco || null
    };

    return this.http.post<RespostaApi<RespostaAutenticacao>>(`${this.apiUrl}/registrar`, registerDto).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.definirDadosAutenticacao(response.dados);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro no registro:', error);
        return throwError(() => ({
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao criar usuário',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        }));
      })
    );
  }

  obterUsuarioAtualDaApi(): Observable<ApiResponse<Usuario>> {
    return this.http.get<RespostaApi<Usuario>>(`${this.apiUrl}/me`).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.usuarioAtualSubject.next(response.dados);
          localStorage.setItem(this.userKey, JSON.stringify(response.dados));
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao obter usuário:', error);
        this.logout();
        return throwError(() => ({
          success: false,
          data: undefined,
          message: 'Erro ao obter dados do usuário',
          errors: []
        }));
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.usuarioAtualSubject.next(null);
  }

  estaAutenticado(): boolean {
    return !!this.obterToken() && !!this.usuarioAtualSubject.value;
  }

  obterToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  obterUsuarioAtual(): Usuario | null {
    return this.usuarioAtualSubject.value;
  }

  atualizarUsuarioAtual(usuario: Usuario): void {
    this.usuarioAtualSubject.next(usuario);
    localStorage.setItem(this.userKey, JSON.stringify(usuario));
  }

  private definirDadosAutenticacao(dadosAuth: RespostaAutenticacao): void {
    localStorage.setItem(this.tokenKey, dadosAuth.token);
    localStorage.setItem(this.userKey, JSON.stringify(dadosAuth.usuario));
    this.usuarioAtualSubject.next(dadosAuth.usuario);
  }

  private carregarUsuarioDoStorage(): void {
    const token = this.obterToken();
    const userStr = localStorage.getItem(this.userKey);
    
    if (token && userStr) {
      try {
        const usuario = JSON.parse(userStr) as Usuario;
        this.usuarioAtualSubject.next(usuario);
      } catch (error) {
        console.error('Erro ao carregar usuário do storage:', error);
        this.logout();
      }
    }
  }

  temPermissao(permissao: string): boolean {
    const usuario = this.obterUsuarioAtual();
    if (!usuario) return false;

    if (usuario.papel === 'admin') return true;

    return false;
  }
}
