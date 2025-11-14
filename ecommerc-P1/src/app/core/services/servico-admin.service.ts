import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Produto, Categoria } from '../../models/produto.model';
import { Usuario } from '../../models/usuario.model';
import { ApiResponse } from '../../models/resposta-api.model';

export interface Estatisticas {
  totalProdutos: number;
  produtosAtivos: number;
  produtosInativos: number;
  produtosEmDestaque: number;
  totalCategorias: number;
  totalUsuarios: number;
  usuariosAtivos: number;
}

export interface ProdutoForm {
  nome: string;
  slug: string;
  descricao: string;
  preco: number;
  estoque: number;
  categoriaId: number;
  imagemPrincipal?: string;
  imagens?: string[];
  ativo: boolean;
  destaque: boolean;
  emPromocao: boolean;
}

interface CategoriaForm {
  nome: string;
  slug: string;
  descricao?: string;
  imagem?: string;
  ativo: boolean;
}

interface UsuarioUpdate {
  nome?: string;
  telefone?: string;
  endereco?: string;
  ativo?: boolean;
  papel?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ServicoAdmin {
  private baseUrl = `${environment.apiUrl}/admin`;
  private readonly STORAGE_KEY_PRODUTOS = 'admin_produtos';
  private readonly STORAGE_KEY_CATEGORIAS = 'admin_categorias';

  constructor(private http: HttpClient) {
    this.initializeStorage();
  }

  private initializeStorage(): void {
    if (!localStorage.getItem(this.STORAGE_KEY_PRODUTOS)) {
      localStorage.setItem(this.STORAGE_KEY_PRODUTOS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.STORAGE_KEY_CATEGORIAS)) {
      localStorage.setItem(this.STORAGE_KEY_CATEGORIAS, JSON.stringify([]));
    }
  }

  private getProdutosFromStorage(): Produto[] {
    const data = localStorage.getItem(this.STORAGE_KEY_PRODUTOS);
    return data ? JSON.parse(data) : [];
  }

  private saveProdutosToStorage(produtos: Produto[]): void {
    localStorage.setItem(this.STORAGE_KEY_PRODUTOS, JSON.stringify(produtos));
  }

  private getCategoriasFromStorage(): Categoria[] {
    const data = localStorage.getItem(this.STORAGE_KEY_CATEGORIAS);
    return data ? JSON.parse(data) : [];
  }

  private saveCategoriasToStorage(categorias: Categoria[]): void {
    localStorage.setItem(this.STORAGE_KEY_CATEGORIAS, JSON.stringify(categorias));
  }

  // ===================
  // DASHBOARD
  // ===================

  obterEstatisticas(): Observable<ApiResponse<Estatisticas>> {
    // Calcular estatísticas baseadas no localStorage
    console.log('Calculando estatísticas do localStorage...');
    
    const produtos = this.getProdutosFromStorage();
    const categorias = this.getCategoriasFromStorage();
    
    const estatisticas: Estatisticas = {
      totalProdutos: produtos.length,
      produtosAtivos: produtos.filter(p => p.ativo).length,
      produtosInativos: produtos.filter(p => !p.ativo).length,
      produtosEmDestaque: produtos.filter(p => p.destaque).length,
      totalCategorias: categorias.length,
      totalUsuarios: 0,
      usuariosAtivos: 0
    };
    
    return of({
      success: true,
      message: 'Estatísticas calculadas',
      data: estatisticas
    });
  }

  // ===================
  // PRODUTOS
  // ===================

  criarProduto(produto: ProdutoForm): Observable<ApiResponse<Produto>> {
    console.log('Criando produto na API...');
    return this.http.post<ApiResponse<Produto>>(`${this.baseUrl}/produtos`, produto).pipe(
      map(response => {
        // Também salvar no localStorage para cache
        if (response.success && response.data) {
          const produtos = this.getProdutosFromStorage();
          produtos.push(response.data);
          this.saveProdutosToStorage(produtos);
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const produtos = this.getProdutosFromStorage();
        const novoId = produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1;
        
        const novoProduto: Produto = {
          id: novoId,
          nome: produto.nome,
          slug: produto.slug,
          descricao: produto.descricao,
          descricaoCurta: produto.descricao.substring(0, 100),
          preco: produto.preco,
          precoOriginal: produto.preco,
          estoque: produto.estoque,
          categoriaId: produto.categoriaId,
          marca: '',
          imagemPrincipal: produto.imagemPrincipal || '/assets/images/products/default.jpg',
          imagens: produto.imagens || [],
          ativo: produto.ativo,
          destaque: produto.destaque,
          emPromocao: produto.emPromocao,
          avaliacao: 0,
          numeroAvaliacoes: 0,
          tags: [],
          especificacoes: {},
          criadoEm: new Date().toISOString(),
          atualizadoEm: new Date().toISOString()
        };
        
        produtos.push(novoProduto);
        this.saveProdutosToStorage(produtos);
        
        return of({
          success: true,
          message: 'Produto criado com sucesso (fallback localStorage)',
          data: novoProduto
        });
      })
    );
  }

  atualizarProduto(id: number, produtoData: Partial<ProdutoForm>): Observable<ApiResponse<Produto>> {
    console.log('Atualizando produto na API...', id);
    return this.http.put<ApiResponse<Produto>>(`${this.baseUrl}/produtos/${id}`, produtoData).pipe(
      map(response => {
        // Também atualizar no localStorage
        if (response.success && response.data) {
          const produtos = this.getProdutosFromStorage();
          const index = produtos.findIndex(p => p.id === id);
          if (index !== -1) {
            produtos[index] = response.data;
            this.saveProdutosToStorage(produtos);
          }
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const produtos = this.getProdutosFromStorage();
        const index = produtos.findIndex(p => p.id === id);
        
        if (index === -1) {
          return of({
            success: false,
            message: 'Produto não encontrado',
            data: undefined
          });
        }
        
        const produtoAtualizado: Produto = {
          ...produtos[index],
          nome: produtoData.nome || produtos[index].nome,
          slug: produtoData.slug || produtos[index].slug,
          descricao: produtoData.descricao || produtos[index].descricao,
          descricaoCurta: produtoData.descricao ? produtoData.descricao.substring(0, 100) : produtos[index].descricaoCurta,
          preco: produtoData.preco ?? produtos[index].preco,
          estoque: produtoData.estoque ?? produtos[index].estoque,
          categoriaId: produtoData.categoriaId ?? produtos[index].categoriaId,
          imagemPrincipal: produtoData.imagemPrincipal || produtos[index].imagemPrincipal,
          imagens: produtoData.imagens || produtos[index].imagens,
          ativo: produtoData.ativo ?? produtos[index].ativo,
          destaque: produtoData.destaque ?? produtos[index].destaque,
          emPromocao: produtoData.emPromocao ?? produtos[index].emPromocao,
          atualizadoEm: new Date().toISOString()
        };
        
        produtos[index] = produtoAtualizado;
        this.saveProdutosToStorage(produtos);
        
        return of({
          success: true,
          message: 'Produto atualizado com sucesso (fallback localStorage)',
          data: produtoAtualizado
        });
      })
    );
  }

  deletarProduto(id: number): Observable<ApiResponse<boolean>> {
    console.log('Deletando produto na API...', id);
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/produtos/${id}`).pipe(
      map(response => {
        // Também deletar do localStorage
        if (response.success) {
          const produtos = this.getProdutosFromStorage();
          const produtosFiltrados = produtos.filter(p => p.id !== id);
          this.saveProdutosToStorage(produtosFiltrados);
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const produtos = this.getProdutosFromStorage();
        const produtosFiltrados = produtos.filter(p => p.id !== id);
        
        if (produtos.length === produtosFiltrados.length) {
          return of({
            success: false,
            message: 'Produto não encontrado',
            data: false
          });
        }
        
        this.saveProdutosToStorage(produtosFiltrados);
        
        return of({
          success: true,
          message: 'Produto excluído com sucesso (fallback localStorage)',
          data: true
        });
      })
    );
  }

  listarProdutosAdmin(): Observable<ApiResponse<Produto[]>> {
    console.log('Listando produtos do localStorage...');
    const produtos = this.getProdutosFromStorage();
    
    return of({
      success: true,
      message: 'Produtos carregados',
      data: produtos
    });
  }

  // ===================
  // CATEGORIAS
  // ===================

  criarCategoria(categoria: CategoriaForm): Observable<ApiResponse<Categoria>> {
    console.log('Criando categoria na API...');
    return this.http.post<ApiResponse<Categoria>>(`${this.baseUrl}/categorias`, categoria).pipe(
      map(response => {
        // Também salvar no localStorage
        if (response.success && response.data) {
          const categorias = this.getCategoriasFromStorage();
          categorias.push(response.data);
          this.saveCategoriasToStorage(categorias);
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const categorias = this.getCategoriasFromStorage();
        const novoId = categorias.length > 0 ? Math.max(...categorias.map(c => c.id)) + 1 : 1;
        
        const novaCategoria: Categoria = {
          id: novoId,
          nome: categoria.nome,
          slug: categoria.slug,
          descricao: categoria.descricao || '',
          imagem: categoria.imagem || '/assets/images/categories/default.jpg',
          ativo: categoria.ativo
        };
        
        categorias.push(novaCategoria);
        this.saveCategoriasToStorage(categorias);
        
        return of({
          success: true,
          message: 'Categoria criada com sucesso (fallback localStorage)',
          data: novaCategoria
        });
      })
    );
  }

  atualizarCategoria(id: number, categoriaData: Partial<CategoriaForm>): Observable<ApiResponse<Categoria>> {
    console.log('Atualizando categoria na API...', id);
    return this.http.put<ApiResponse<Categoria>>(`${this.baseUrl}/categorias/${id}`, categoriaData).pipe(
      map(response => {
        // Também atualizar no localStorage
        if (response.success && response.data) {
          const categorias = this.getCategoriasFromStorage();
          const index = categorias.findIndex(c => c.id === id);
          if (index !== -1) {
            categorias[index] = response.data;
            this.saveCategoriasToStorage(categorias);
          }
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const categorias = this.getCategoriasFromStorage();
        const index = categorias.findIndex(c => c.id === id);
        
        if (index === -1) {
          return of({
            success: false,
            message: 'Categoria não encontrada',
            data: undefined
          });
        }
        
        const categoriaAtualizada: Categoria = {
          ...categorias[index],
          nome: categoriaData.nome || categorias[index].nome,
          slug: categoriaData.slug || categorias[index].slug,
          descricao: categoriaData.descricao ?? categorias[index].descricao,
          imagem: categoriaData.imagem || categorias[index].imagem,
          ativo: categoriaData.ativo ?? categorias[index].ativo
        };
        
        categorias[index] = categoriaAtualizada;
        this.saveCategoriasToStorage(categorias);
        
        return of({
          success: true,
          message: 'Categoria atualizada com sucesso (fallback localStorage)',
          data: categoriaAtualizada
        });
      })
    );
  }

  deletarCategoria(id: number): Observable<ApiResponse<boolean>> {
    console.log('Deletando categoria na API...', id);
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/categorias/${id}`).pipe(
      map(response => {
        // Também deletar do localStorage
        if (response.success) {
          const categorias = this.getCategoriasFromStorage();
          const categoriasFiltradas = categorias.filter(c => c.id !== id);
          this.saveCategoriasToStorage(categoriasFiltradas);
        }
        return response;
      }),
      catchError((error) => {
        console.warn('Erro na API, usando localStorage como fallback...', error);
        // Fallback para localStorage
        const categorias = this.getCategoriasFromStorage();
        const categoriasFiltradas = categorias.filter(c => c.id !== id);
        
        if (categorias.length === categoriasFiltradas.length) {
          return of({
            success: false,
            message: 'Categoria não encontrada',
            data: false
          });
        }
        
        this.saveCategoriasToStorage(categoriasFiltradas);
        
        return of({
          success: true,
          message: 'Categoria excluída com sucesso (fallback localStorage)',
          data: true
        });
      })
    );
  }

  listarCategoriasAdmin(): Observable<ApiResponse<Categoria[]>> {
    console.log('Listando categorias do localStorage...');
    const categorias = this.getCategoriasFromStorage();
    
    return of({
      success: true,
      message: 'Categorias carregadas',
      data: categorias
    });
  }

  // ===================
  // USUÁRIOS
  // ===================

  listarUsuarios(filtros?: {
    busca?: string;
    papel?: string;
    ativo?: boolean;
  }): Observable<ApiResponse<Usuario[]>> {
    // Construir parâmetros de query
    let params = new HttpParams();
    
    if (filtros?.busca) {
      params = params.set('busca', filtros.busca);
    }
    if (filtros?.papel && filtros.papel !== 'todos') {
      params = params.set('papel', filtros.papel);
    }
    if (filtros?.ativo !== undefined) {
      params = params.set('ativo', filtros.ativo.toString());
    }

    // Tentar obter da API primeiro
    return this.http.get<any>(`${this.baseUrl}/usuarios`, { params }).pipe(
      map(response => {
        console.log('Usuários carregados da API:', response.dados?.length || 0);
        
        // Sincronizar com localStorage
        if (response.sucesso && response.dados) {
          localStorage.setItem('usuarios', JSON.stringify(response.dados));
        }
        
        return {
          success: response.sucesso,
          message: 'Lista de usuários obtida com sucesso',
          data: response.dados || []
        };
      }),
      catchError((error) => {
        console.warn('Erro ao carregar usuários da API. Tentando localStorage...', error);
        
        // Fallback para localStorage
        const usuariosStorage = localStorage.getItem('usuarios');
        let usuarios: Usuario[] = usuariosStorage ? JSON.parse(usuariosStorage) : [];
        
        // Aplicar filtros no localStorage
        if (filtros?.busca) {
          const busca = filtros.busca.toLowerCase();
          usuarios = usuarios.filter(u => 
            u.nome?.toLowerCase().includes(busca) || 
            u.email?.toLowerCase().includes(busca)
          );
        }
        if (filtros?.papel && filtros.papel !== 'todos') {
          usuarios = usuarios.filter(u => u.papel === filtros.papel);
        }
        if (filtros?.ativo !== undefined) {
          usuarios = usuarios.filter(u => u.ativo === filtros.ativo);
        }
        
        return of({
          success: true,
          message: 'Lista de usuários (localStorage)',
          data: usuarios
        });
      })
    );
  }

  atualizarUsuario(id: number, usuario: UsuarioUpdate): Observable<ApiResponse<Usuario>> {
    // Simulação - backend não implementado
    console.warn('API não disponível. Simulando atualização de usuário...');
    return of({
      success: true,
      message: 'Usuário atualizado com sucesso (simulado)',
      data: {} as Usuario
    });
  }

  alterarStatusUsuario(id: number, ativo: boolean): Observable<ApiResponse<Usuario>> {
    // Simulação - backend não implementado
    console.warn('API não disponível. Simulando alteração de status...');
    return of({
      success: true,
      message: 'Status alterado com sucesso (simulado)',
      data: {} as Usuario
    });
  }

  alterarPapelUsuario(id: number, papel: string): Observable<ApiResponse<Usuario>> {
    // Simulação - backend não implementado
    console.warn('API não disponível. Simulando alteração de papel...');
    return of({
      success: true,
      message: 'Papel alterado com sucesso (simulado)',
      data: {} as Usuario
    });
  }

  // ===================
  // PEDIDOS
  // ===================

  listarPedidos(filtros?: {
    busca?: string;
    status?: string;
  }): Observable<ApiResponse<any[]>> {
    // Construir parâmetros de query
    let params = new HttpParams();
    
    if (filtros?.busca) {
      params = params.set('busca', filtros.busca);
    }
    if (filtros?.status && filtros.status !== 'todos') {
      params = params.set('status', filtros.status);
    }

    // Tentar obter da API primeiro
    return this.http.get<any>(`${this.baseUrl}/pedidos`, { params }).pipe(
      map(response => {
        console.log('Pedidos carregados da API:', response.dados?.length || 0);
        
        // Sincronizar com localStorage
        if (response.sucesso && response.dados) {
          localStorage.setItem('pedidos', JSON.stringify(response.dados));
        }
        
        return {
          success: response.sucesso,
          message: 'Lista de pedidos obtida com sucesso',
          data: response.dados || []
        };
      }),
      catchError((error) => {
        console.warn('Erro ao carregar pedidos da API. Tentando localStorage...', error);
        
        // Fallback para localStorage
        const pedidosStorage = localStorage.getItem('pedidos');
        let pedidos: any[] = pedidosStorage ? JSON.parse(pedidosStorage) : [];
        
        // Aplicar filtros no localStorage
        if (filtros?.busca) {
          const busca = filtros.busca.toLowerCase();
          pedidos = pedidos.filter(p => 
            p.id?.toString().includes(busca) ||
            p.usuario?.nome?.toLowerCase().includes(busca) ||
            p.usuario?.email?.toLowerCase().includes(busca)
          );
        }
        if (filtros?.status && filtros.status !== 'todos') {
          pedidos = pedidos.filter(p => p.status === filtros.status);
        }
        
        return of({
          success: true,
          message: 'Lista de pedidos (localStorage)',
          data: pedidos
        });
      })
    );
  }

  atualizarStatusPedido(id: number, status: string): Observable<ApiResponse<any>> {
    return this.http.patch<any>(`${this.baseUrl}/pedidos/${id}/status`, { status }).pipe(
      map(response => {
        console.log('Status do pedido atualizado:', response);
        
        // Atualizar localStorage
        const pedidosStorage = localStorage.getItem('pedidos');
        if (pedidosStorage) {
          const pedidos = JSON.parse(pedidosStorage);
          const index = pedidos.findIndex((p: any) => p.id === id);
          if (index !== -1) {
            pedidos[index].status = status;
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
          }
        }
        
        return {
          success: response.sucesso || true,
          message: response.mensagem || 'Status atualizado com sucesso',
          data: response.dados || response
        };
      }),
      catchError((error) => {
        console.warn('Erro ao atualizar status do pedido na API:', error);
        
        // Fallback para localStorage
        const pedidosStorage = localStorage.getItem('pedidos');
        if (pedidosStorage) {
          const pedidos = JSON.parse(pedidosStorage);
          const index = pedidos.findIndex((p: any) => p.id === id);
          if (index !== -1) {
            pedidos[index].status = status;
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            
            return of({
              success: true,
              message: 'Status atualizado com sucesso (localStorage)',
              data: pedidos[index]
            });
          }
        }
        
        return of({
          success: false,
          message: 'Erro ao atualizar status do pedido',
          data: null
        });
      })
    );
  }
}