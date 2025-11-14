import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoAdmin } from '../../core/services/servico-admin.service';
import { Usuario } from '../../models/usuario.model';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminLayoutComponent],
  template: `
    <app-admin-layout>
      <div class="admin-usuarios">
        <div class="header">
          <h1>Gerenciar Usuários</h1>
          <button class="btn-refresh" (click)="carregarUsuarios()">🔄 Recarregar</button>
        </div>

        <!-- Filtros -->
        <div class="filters">
          <input type="text" [(ngModel)]="filtro.busca" (ngModelChange)="filtrarUsuarios()" 
                 placeholder="🔍 Buscar usuários...">
          <select [(ngModel)]="filtro.papel" (ngModelChange)="filtrarUsuarios()">
            <option value="todos">Todos os Papéis</option>
            <option value="admin">Administradores</option>
            <option value="usuario">Clientes</option>
            <option value="user">Clientes (Legacy)</option>
          </select>
          <select [(ngModel)]="filtro.ativo" (ngModelChange)="filtrarUsuarios()">
            <option value="todos">Todos os Status</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </div>

        <!-- Tabela de Usuários -->
        <div class="table-container">
          <table *ngIf="usuariosFiltrados.length > 0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Papel</th>
                <th>Status</th>
                <th>Cadastro</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let usuario of usuariosFiltrados">
                <td>{{ usuario.id }}</td>
                <td>{{ usuario.nome }}</td>
                <td>{{ usuario.email }}</td>
                <td>
                  <span [class]="usuario.papel === 'admin' ? 'badge-admin' : 'badge-user'">
                    {{ usuario.papel === 'admin' ? 'Administrador' : 'Cliente' }}
                  </span>
                </td>
                <td>
                  <span [class]="usuario.ativo ? 'badge-ativo' : 'badge-inativo'">
                    {{ usuario.ativo ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
                <td>{{ usuario.criadoEm | date:'dd/MM/yyyy HH:mm' }}</td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="usuariosFiltrados.length === 0" class="empty-state">
            <p>📭 Nenhum usuário encontrado</p>
          </div>
        </div>

        <!-- Estatísticas -->
        <div class="stats-container">
          <div class="stat-item">
            <strong>{{ usuarios.length }}</strong>
            <p>Total de Usuários</p>
          </div>
          <div class="stat-item">
            <strong>{{ contarAtivos() }}</strong>
            <p>Ativos</p>
          </div>
          <div class="stat-item">
            <strong>{{ contarAdmins() }}</strong>
            <p>Administradores</p>
          </div>
        </div>
      </div>
    </app-admin-layout>
  `,
  styles: [`
    .admin-usuarios {
      max-width: 1400px;
      margin: 0 auto;
    }

    .header h1 {
      font-size: 2rem;
      color: #2c3e50;
      margin: 0 0 2rem 0;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .btn-refresh {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-refresh:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .filters {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .filters input,
    .filters select {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    .filters input:focus,
    .filters select:focus {
      outline: none;
      border-color: #667eea;
    }

    .table-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      margin-bottom: 2rem;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    thead {
      background: #f8f9fa;
    }

    th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #555;
      border-bottom: 2px solid #dee2e6;
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid #dee2e6;
    }

    .badge-admin {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-user {
      background: #6c757d;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-ativo {
      background: #28a745;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-inativo {
      background: #dc3545;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .stats-container {
      background: white;
      padding: 1.5rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      display: flex;
      justify-content: space-around;
      flex-wrap: wrap;
      gap: 2rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-item strong {
      display: block;
      font-size: 2.5rem;
      color: #667eea;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .stat-item p {
      margin: 0;
      color: #7f8c8d;
      font-size: 0.95rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #7f8c8d;
    }

    .empty-state p {
      font-size: 1.2rem;
      margin: 0;
    }

    @media (max-width: 768px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .table-container {
        overflow-x: auto;
      }

      .stats-container {
        flex-direction: column;
      }
    }
  `]
})
export class AdminUsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];

  filtro = {
    busca: '',
    papel: 'todos',
    ativo: 'todos'
  };

  constructor(
    private servicoAdmin: ServicoAdmin
  ) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    console.log('🔄 Carregando usuários da API...');
    this.servicoAdmin.listarUsuarios().subscribe({
      next: (response) => {
        console.log('✅ Resposta da API:', response);
        if (response.success && response.data) {
          this.usuarios = response.data;
          this.filtrarUsuarios();
          console.log('✅ Usuários carregados:', this.usuarios.length);
          console.log('📊 Dados:', this.usuarios);
        } else {
          console.warn('⚠️ Resposta sem dados:', response);
        }
      },
      error: (erro) => {
        console.error('❌ Erro ao carregar usuários:', erro);
        this.usuarios = [];
        this.filtrarUsuarios();
      }
    });
  }

  filtrarUsuarios(): void {
    this.usuariosFiltrados = this.usuarios.filter(u => {
      const matchBusca = !this.filtro.busca || 
        u.nome.toLowerCase().includes(this.filtro.busca.toLowerCase()) ||
        u.email.toLowerCase().includes(this.filtro.busca.toLowerCase());
      
      const matchPapel = this.filtro.papel === 'todos' || u.papel === this.filtro.papel;
      
      const matchAtivo = this.filtro.ativo === 'todos' || 
        (this.filtro.ativo === 'true' && u.ativo) ||
        (this.filtro.ativo === 'false' && !u.ativo);

      return matchBusca && matchPapel && matchAtivo;
    });
  }

  contarAtivos(): number {
    return this.usuarios.filter(u => u.ativo).length;
  }

  contarAdmins(): number {
    return this.usuarios.filter(u => u.papel === 'admin').length;
  }

  contarClientes(): number {
    return this.usuarios.filter(u => u.papel === 'usuario' || u.papel === 'user').length;
  }
}
