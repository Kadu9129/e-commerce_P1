import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoAdmin } from '../../core/services/servico-admin.service';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-usuarios">
      <div class="header">
        <h1>Gerenciar Usuários</h1>
      </div>

      <!-- Filtros -->
      <div class="filters">
        <input type="text" [(ngModel)]="filtro.busca" (ngModelChange)="filtrarUsuarios()" 
               placeholder="🔍 Buscar usuários...">
        <select [(ngModel)]="filtro.papel" (ngModelChange)="filtrarUsuarios()">
          <option value="todos">Todos os Papéis</option>
          <option value="admin">Administradores</option>
          <option value="user">Usuários</option>
        </select>
        <select [(ngModel)]="filtro.status" (ngModelChange)="filtrarUsuarios()">
          <option value="todos">Todos os Status</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
        </select>
      </div>

      <!-- Tabela de Usuários -->
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Email</th>
              <th>Telefone</th>
              <th>Papel</th>
              <th>Status</th>
              <th>Data Cadastro</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let usuario of usuariosFiltrados">
              <td>{{ usuario.id }}</td>
              <td>{{ usuario.nome }}</td>
              <td>{{ usuario.email }}</td>
              <td>{{ usuario.telefone || '-' }}</td>
              <td>
                <span [class]="usuario.papel === 'admin' ? 'badge-admin' : 'badge-user'">
                  {{ usuario.papel === 'admin' ? '👑 Admin' : '👤 Usuário' }}
                </span>
              </td>
              <td>
                <span [class]="usuario.ativo ? 'badge-success' : 'badge-danger'">
                  {{ usuario.ativo ? 'Ativo' : 'Inativo' }}
                </span>
              </td>
              <td>{{ usuario.criadoEm | date:'dd/MM/yyyy' }}</td>
              <td class="actions">
                <button class="btn-toggle" (click)="toggleStatus(usuario)">
                  {{ usuario.ativo ? '🔒 Desativar' : '✅ Ativar' }}
                </button>
                <button class="btn-role" (click)="toggleRole(usuario)">
                  {{ usuario.papel === 'admin' ? '👤 Tornar User' : '👑 Tornar Admin' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Estatísticas -->
      <div class="stats-footer">
        <div class="stat-item">
          <strong>Total de Usuários:</strong> {{ usuarios.length }}
        </div>
        <div class="stat-item">
          <strong>Ativos:</strong> {{ contarAtivos() }}
        </div>
        <div class="stat-item">
          <strong>Administradores:</strong> {{ contarAdmins() }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-usuarios {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 2rem;
    }

    .header h1 {
      font-size: 2rem;
      color: #333;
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
      border-radius: 6px;
      font-size: 1rem;
    }

    .table-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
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

    .badge-success {
      background: #28a745;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .badge-danger {
      background: #dc3545;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .badge-admin {
      background: #6f42c1;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .badge-user {
      background: #17a2b8;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .btn-toggle {
      background: #ffc107;
      color: #333;
      border: none;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      white-space: nowrap;
    }

    .btn-role {
      background: #6f42c1;
      color: white;
      border: none;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      white-space: nowrap;
    }

    .stats-footer {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      gap: 2rem;
      justify-content: center;
    }

    .stat-item {
      font-size: 1.1rem;
    }

    .stat-item strong {
      color: #007bff;
    }

    @media (max-width: 768px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .table-container {
        overflow-x: auto;
      }

      .stats-footer {
        flex-direction: column;
        gap: 1rem;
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
    status: 'todos'
  };

  constructor(private servicoAdmin: ServicoAdmin) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.servicoAdmin.listarUsuarios().subscribe(response => {
      if (response.success && response.data) {
        this.usuarios = response.data;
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
      
      const matchStatus = this.filtro.status === 'todos' ||
        (this.filtro.status === 'ativo' && u.ativo) ||
        (this.filtro.status === 'inativo' && !u.ativo);

      return matchBusca && matchPapel && matchStatus;
    });
  }

  toggleStatus(usuario: Usuario): void {
    this.servicoAdmin.alterarStatusUsuario(usuario.id, !usuario.ativo).subscribe({
      next: (response) => {
        if (response.success) {
          this.carregarUsuarios();
        }
      },
      error: (error) => {
        console.error('Erro ao alterar status:', error);
        alert('Erro ao alterar status do usuário.');
      }
    });
  }

  toggleRole(usuario: Usuario): void {
    const novoPapel = usuario.papel === 'admin' ? 'user' : 'admin';
    this.servicoAdmin.alterarPapelUsuario(usuario.id, novoPapel).subscribe({
      next: (response) => {
        if (response.success) {
          this.carregarUsuarios();
        }
      },
      error: (error) => {
        console.error('Erro ao alterar papel:', error);
        alert('Erro ao alterar papel do usuário.');
      }
    });
  }

  contarAtivos(): number {
    return this.usuarios.filter(u => u.ativo).length;
  }

  contarAdmins(): number {
    return this.usuarios.filter(u => u.papel === 'admin').length;
  }
}
