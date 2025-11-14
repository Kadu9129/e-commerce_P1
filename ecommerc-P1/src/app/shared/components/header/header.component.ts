import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { ServicoAutenticacao, ServicoCarrinho } from '@core/services';
import { Usuario } from '@models/usuario.model';
import { ItemCarrinho } from '@models/produto.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container">
        <div class="nav-brand">
          <a routerLink="/" class="logo">
            <h1>E-Shop</h1>
          </a>
        </div>

        <nav class="nav-menu" [class.active]="isMenuOpen">
          <ul class="nav-list">
            <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a></li>
            <li><a routerLink="/products" routerLinkActive="active">Produtos</a></li>
            <li><a routerLink="/categories" routerLinkActive="active">Categorias</a></li>
          </ul>
        </nav>

        <div class="nav-actions">
          <div class="search-box">
            <input 
              type="text" 
              placeholder="Buscar produtos..."
              [(ngModel)]="searchQuery"
              (keyup.enter)="onSearch()"
            >
            <button (click)="onSearch()" class="search-btn">
              <i class="icon-search">🔍</i>
            </button>
          </div>

          <div class="user-actions">
            <a routerLink="/cart" class="cart-link">
              <i class="icon-cart">🛒</i>
              <span class="cart-count" *ngIf="cartItemCount > 0">{{ cartItemCount }}</span>
            </a>

            <div class="user-menu" *ngIf="currentUser; else authLinks">
              <div class="user-info" (click)="toggleUserMenu()">
                <span>Olá, {{ currentUser.nome }}</span>
                <i class="icon-arrow">▼</i>
              </div>
              <div class="dropdown-menu" [class.active]="isUserMenuOpen">
                <a routerLink="/profile">Meu Perfil</a>
                <a routerLink="/orders">Meus Pedidos</a>
                <a routerLink="/admin" *ngIf="currentUser.papel === 'admin'" class="admin-link">
                  👑 Painel Admin
                </a>
                <a href="#" (click)="logout($event)">Sair</a>
              </div>
            </div>

            <ng-template #authLinks>
              <a routerLink="/login" class="auth-link">Entrar</a>
              <a routerLink="/register" class="auth-link register">Cadastrar</a>
            </ng-template>
          </div>

          <button class="mobile-menu-btn" (click)="toggleMobileMenu()">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  `,
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  currentUser: Usuario | null = null;
  cartItemCount = 0;
  searchQuery = '';
  isMenuOpen = false;
  isUserMenuOpen = false;

  constructor(
    private servicoAutenticacao: ServicoAutenticacao,
    private servicoCarrinho: ServicoCarrinho,
    private router: Router
  ) {}

  ngOnInit() {
    // Observar usuário logado
    this.servicoAutenticacao.usuarioAtual$.subscribe((usuario: Usuario | null) => {
      this.currentUser = usuario;
    });

    // Observar itens do carrinho
    this.servicoCarrinho.itensCarrinho$.subscribe((itens: ItemCarrinho[]) => {
      this.cartItemCount = itens.reduce((total: number, item: ItemCarrinho) => total + item.quantidade, 0);
    });
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { 
        queryParams: { search: this.searchQuery.trim() } 
      });
    }
  }

  toggleMobileMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  logout(event: Event) {
    event.preventDefault();
    this.servicoAutenticacao.logout();
    this.isUserMenuOpen = false;
    this.router.navigate(['/']);
  }
}