import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ServicoAutenticacao } from '../../core/services/servico-autenticacao.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-layout">
      <!-- Sidebar -->
      <aside class="admin-sidebar">
        <div class="sidebar-header">
          <h2>⚙️ Admin Panel</h2>
        </div>
        
        <nav class="sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-item">
            <span class="icon">📊</span>
            <span class="label">Dashboard</span>
          </a>
          <a routerLink="/admin/produtos" routerLinkActive="active" class="nav-item">
            <span class="icon">📦</span>
            <span class="label">Produtos</span>
          </a>
          <a routerLink="/admin/categorias" routerLinkActive="active" class="nav-item">
            <span class="icon">🏷️</span>
            <span class="label">Categorias</span>
          </a>
          <a routerLink="/admin/usuarios" routerLinkActive="active" class="nav-item">
            <span class="icon">👥</span>
            <span class="label">Usuários</span>
          </a>
          <a routerLink="/admin/pedidos" routerLinkActive="active" class="nav-item">
            <span class="icon">📋</span>
            <span class="label">Pedidos</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <button class="btn-home" (click)="goHome()">
            <span class="icon">🏠</span>
            <span class="label">Voltar ao Site</span>
          </button>
          <button class="logout-btn" (click)="logout()">
            <span class="icon">🚪</span>
            <span class="label">Sair</span>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="admin-content">
        <ng-content></ng-content>
      </main>
    </div>
  `,
  styles: [`
    .admin-layout {
      display: flex;
      min-height: 100vh;
      background: #f5f7fa;
    }

    /* SIDEBAR */
    .admin-sidebar {
      width: 260px;
      background: linear-gradient(180deg, #2c3e50 0%, #34495e 100%);
      color: white;
      display: flex;
      flex-direction: column;
      position: fixed;
      height: 100vh;
      left: 0;
      top: 0;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
      z-index: 1000;
      overflow-y: auto;
    }

    .sidebar-header {
      padding: 1.5rem;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      text-align: center;
    }

    .sidebar-header h2 {
      margin: 0;
      font-size: 1.4rem;
      font-weight: 600;
    }

    .sidebar-nav {
      flex: 1;
      padding: 1rem 0;
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 0.875rem 1.5rem;
      color: rgba(255,255,255,0.8);
      text-decoration: none;
      transition: all 0.3s ease;
      border-left: 3px solid transparent;
      gap: 0.75rem;
    }

    .nav-item:hover {
      background: rgba(255,255,255,0.1);
      color: white;
    }

    .nav-item.active {
      background: rgba(255,255,255,0.15);
      color: white;
      border-left-color: #3498db;
      font-weight: 500;
    }

    .nav-item .icon {
      font-size: 1.25rem;
      width: 24px;
      text-align: center;
      flex-shrink: 0;
    }

    .nav-item .label {
      font-size: 0.95rem;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid rgba(255,255,255,0.1);
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .btn-home,
    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      border: 1px solid rgba(255,255,255,0.3);
      color: white;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.95rem;
      background: transparent;
    }

    .btn-home {
      background: rgba(52, 152, 219, 0.2);
      border-color: rgba(52, 152, 219, 0.3);
    }

    .btn-home:hover {
      background: rgba(52, 152, 219, 0.3);
      border-color: rgba(52, 152, 219, 0.5);
    }

    .logout-btn {
      background: rgba(231, 76, 60, 0.2);
      border-color: rgba(231, 76, 60, 0.3);
    }

    .logout-btn:hover {
      background: rgba(231, 76, 60, 0.3);
      border-color: rgba(231, 76, 60, 0.5);
    }

    /* MAIN CONTENT */
    .admin-content {
      flex: 1;
      margin-left: 260px;
      padding: 2rem;
      min-height: 100vh;
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .admin-sidebar {
        width: 70px;
      }

      .sidebar-header h2 {
        font-size: 1.2rem;
      }

      .nav-item .label,
      .logout-btn .label,
      .btn-home .label {
        display: none;
      }

      .nav-item {
        justify-content: center;
        padding: 1rem;
      }

      .btn-home,
      .logout-btn {
        justify-content: center;
      }

      .admin-content {
        margin-left: 70px;
        padding: 1rem;
      }
    }
  `]
})
export class AdminLayoutComponent {
  constructor(
    private servicoAutenticacao: ServicoAutenticacao,
    private router: Router
  ) {}

  logout(): void {
    this.servicoAutenticacao.logout();
    this.router.navigate(['/login']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
