using Microsoft.EntityFrameworkCore;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public interface IServicoProduto
    {
        Task<RespostaApi<RespostaPaginada<Produto>>> ObterProdutosAsync(int? categoriaId = null, string? busca = null, decimal? precoMinimo = null, decimal? precoMaximo = null, int pagina = 1, int tamanhoPagina = 12);
        Task<RespostaApi<Produto>> ObterProdutoPorIdAsync(int id);
        Task<RespostaApi<Produto>> ObterProdutoPorSlugAsync(string slug);
        Task<IEnumerable<Produto>> ObterTodosProdutosAsync();
        Task<RespostaApi<Produto>> CriarProdutoAsync(CriarProdutoDto dto);
        Task<RespostaApi<Produto>> AtualizarProdutoAsync(int id, AtualizarProdutoDto dto);
        Task<RespostaApi<bool>> DeletarProdutoAsync(int id);
    }

    public class ServicoProduto : IServicoProduto
    {
        private readonly AppDbContext _context;

        public ServicoProduto(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RespostaApi<RespostaPaginada<Produto>>> ObterProdutosAsync(
            int? categoriaId = null,
            string? busca = null,
            decimal? precoMinimo = null,
            decimal? precoMaximo = null,
            int pagina = 1,
            int tamanhoPagina = 12)
        {
            try
            {
                var query = _context.Produtos
                    .Include(p => p.Categoria)
                    .Where(p => p.Ativo);

                // Filtro por categoria
                if (categoriaId.HasValue)
                {
                    query = query.Where(p => p.CategoriaId == categoriaId.Value);
                }

                // Filtro por busca
                if (!string.IsNullOrEmpty(busca))
                {
                    query = query.Where(p => p.Nome.Contains(busca) || p.Descricao.Contains(busca));
                }

                // Filtro por preço mínimo
                if (precoMinimo.HasValue)
                {
                    query = query.Where(p => p.Preco >= precoMinimo.Value);
                }

                // Filtro por preço máximo
                if (precoMaximo.HasValue)
                {
                    query = query.Where(p => p.Preco <= precoMaximo.Value);
                }

                var totalCount = await query.CountAsync();

                var produtos = await query
                    .OrderByDescending(p => p.CriadoEm)
                    .Skip((pagina - 1) * tamanhoPagina)
                    .Take(tamanhoPagina)
                    .ToListAsync();

                var hasNext = (pagina * tamanhoPagina) < totalCount;
                var hasPrevious = pagina > 1;

                return new RespostaApi<RespostaPaginada<Produto>>
                {
                    Sucesso = true,
                    Mensagem = "Produtos carregados com sucesso",
                    Dados = new RespostaPaginada<Produto>
                    {
                        Resultados = produtos,
                        Total = totalCount,
                        Proximo = hasNext ? $"page={pagina + 1}" : null,
                        Anterior = hasPrevious ? $"page={pagina - 1}" : null
                    }
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<RespostaPaginada<Produto>>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao carregar produtos",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Produto>> ObterProdutoPorIdAsync(int id)
        {
            try
            {
                var produto = await _context.Produtos
                    .Include(p => p.Categoria)
                    .FirstOrDefaultAsync(p => p.Id == id);

                if (produto == null)
                {
                    return new RespostaApi<Produto>
                    {
                        Sucesso = false,
                        Mensagem = "Produto não encontrado"
                    };
                }

                return new RespostaApi<Produto>
                {
                    Sucesso = true,
                    Dados = produto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Produto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao buscar produto",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Produto>> ObterProdutoPorSlugAsync(string slug)
        {
            try
            {
                var produto = await _context.Produtos
                    .Include(p => p.Categoria)
                    .FirstOrDefaultAsync(p => p.Slug == slug);

                if (produto == null)
                {
                    return new RespostaApi<Produto>
                    {
                        Sucesso = false,
                        Mensagem = "Produto não encontrado"
                    };
                }

                return new RespostaApi<Produto>
                {
                    Sucesso = true,
                    Dados = produto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Produto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao buscar produto",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<IEnumerable<Produto>> ObterTodosProdutosAsync()
        {
            return await _context.Produtos
                .Include(p => p.Categoria)
                .ToListAsync();
        }

        public async Task<RespostaApi<Produto>> CriarProdutoAsync(CriarProdutoDto dto)
        {
            try
            {
                var produto = new Produto
                {
                    Nome = dto.Nome,
                    Slug = dto.Slug,
                    Descricao = dto.Descricao,
                    Preco = dto.Preco,
                    Estoque = dto.Estoque,
                    CategoriaId = dto.CategoriaId,
                    ImagemPrincipal = dto.ImagemPrincipal ?? string.Empty,
                    Imagens = dto.Imagens != null ? System.Text.Json.JsonSerializer.Serialize(dto.Imagens) : "[]",
                    Ativo = dto.Ativo,
                    Destaque = dto.Destaque,
                    EmPromocao = dto.EmPromocao,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                };

                _context.Produtos.Add(produto);
                await _context.SaveChangesAsync();

                // Recarregar com categoria
                await _context.Entry(produto).Reference(p => p.Categoria).LoadAsync();

                return new RespostaApi<Produto>
                {
                    Sucesso = true,
                    Mensagem = "Produto criado com sucesso",
                    Dados = produto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Produto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao criar produto",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Produto>> AtualizarProdutoAsync(int id, AtualizarProdutoDto dto)
        {
            try
            {
                var produto = await _context.Produtos.FindAsync(id);
                
                if (produto == null)
                {
                    return new RespostaApi<Produto>
                    {
                        Sucesso = false,
                        Mensagem = "Produto não encontrado"
                    };
                }

                // Atualizar apenas campos fornecidos
                if (dto.Nome != null) produto.Nome = dto.Nome;
                if (dto.Slug != null) produto.Slug = dto.Slug;
                if (dto.Descricao != null) produto.Descricao = dto.Descricao;
                if (dto.Preco.HasValue) produto.Preco = dto.Preco.Value;
                if (dto.Estoque.HasValue) produto.Estoque = dto.Estoque.Value;
                if (dto.CategoriaId.HasValue) produto.CategoriaId = dto.CategoriaId.Value;
                if (dto.ImagemPrincipal != null) produto.ImagemPrincipal = dto.ImagemPrincipal;
                if (dto.Imagens != null) produto.Imagens = System.Text.Json.JsonSerializer.Serialize(dto.Imagens);
                if (dto.Ativo.HasValue) produto.Ativo = dto.Ativo.Value;
                if (dto.Destaque.HasValue) produto.Destaque = dto.Destaque.Value;
                if (dto.EmPromocao.HasValue) produto.EmPromocao = dto.EmPromocao.Value;
                
                produto.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                // Recarregar com categoria
                await _context.Entry(produto).Reference(p => p.Categoria).LoadAsync();

                return new RespostaApi<Produto>
                {
                    Sucesso = true,
                    Mensagem = "Produto atualizado com sucesso",
                    Dados = produto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Produto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao atualizar produto",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<bool>> DeletarProdutoAsync(int id)
        {
            try
            {
                var produto = await _context.Produtos.FindAsync(id);
                
                if (produto == null)
                {
                    return new RespostaApi<bool>
                    {
                        Sucesso = false,
                        Mensagem = "Produto não encontrado"
                    };
                }

                _context.Produtos.Remove(produto);
                await _context.SaveChangesAsync();

                return new RespostaApi<bool>
                {
                    Sucesso = true,
                    Mensagem = "Produto deletado com sucesso",
                    Dados = true
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<bool>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao deletar produto",
                    Erros = new List<string> { ex.Message }
                };
            }
        }
    }
}
