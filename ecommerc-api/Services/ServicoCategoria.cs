using Microsoft.EntityFrameworkCore;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public interface IServicoCategoria
    {
        Task<RespostaApi<List<Categoria>>> ObterCategoriasAsync();
        Task<RespostaApi<Categoria>> ObterCategoriaPorIdAsync(int id);
        Task<IEnumerable<Categoria>> ObterTodasCategoriasAsync();
        Task<RespostaApi<Categoria>> CriarCategoriaAsync(CriarCategoriaDto dto);
        Task<RespostaApi<Categoria>> AtualizarCategoriaAsync(int id, AtualizarCategoriaDto dto);
        Task<RespostaApi<bool>> DeletarCategoriaAsync(int id);
    }

    public class ServicoCategoria : IServicoCategoria
    {
        private readonly AppDbContext _context;

        public ServicoCategoria(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RespostaApi<List<Categoria>>> ObterCategoriasAsync()
        {
            try
            {
                var categorias = await _context.Categorias
                    .Where(c => c.Ativo)
                    .OrderBy(c => c.Nome)
                    .ToListAsync();

                return new RespostaApi<List<Categoria>>
                {
                    Sucesso = true,
                    Mensagem = "Categorias carregadas com sucesso",
                    Dados = categorias
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<List<Categoria>>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao carregar categorias",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Categoria>> ObterCategoriaPorIdAsync(int id)
        {
            try
            {
                var categoria = await _context.Categorias.FindAsync(id);

                if (categoria == null)
                {
                    return new RespostaApi<Categoria>
                    {
                        Sucesso = false,
                        Mensagem = "Categoria não encontrada"
                    };
                }

                return new RespostaApi<Categoria>
                {
                    Sucesso = true,
                    Dados = categoria
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Categoria>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao buscar categoria",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<IEnumerable<Categoria>> ObterTodasCategoriasAsync()
        {
            return await _context.Categorias.ToListAsync();
        }

        public async Task<RespostaApi<Categoria>> CriarCategoriaAsync(CriarCategoriaDto dto)
        {
            try
            {
                var categoria = new Categoria
                {
                    Nome = dto.Nome,
                    Slug = dto.Slug,
                    Descricao = dto.Descricao ?? string.Empty,
                    Imagem = dto.Imagem,
                    Ativo = dto.Ativo,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                };

                _context.Categorias.Add(categoria);
                await _context.SaveChangesAsync();

                return new RespostaApi<Categoria>
                {
                    Sucesso = true,
                    Mensagem = "Categoria criada com sucesso",
                    Dados = categoria
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Categoria>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao criar categoria",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Categoria>> AtualizarCategoriaAsync(int id, AtualizarCategoriaDto dto)
        {
            try
            {
                var categoria = await _context.Categorias.FindAsync(id);
                
                if (categoria == null)
                {
                    return new RespostaApi<Categoria>
                    {
                        Sucesso = false,
                        Mensagem = "Categoria não encontrada"
                    };
                }

                // Atualizar apenas campos fornecidos
                if (dto.Nome != null) categoria.Nome = dto.Nome;
                if (dto.Slug != null) categoria.Slug = dto.Slug;
                if (dto.Descricao != null) categoria.Descricao = dto.Descricao;
                if (dto.Imagem != null) categoria.Imagem = dto.Imagem;
                if (dto.Ativo.HasValue) categoria.Ativo = dto.Ativo.Value;
                
                categoria.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return new RespostaApi<Categoria>
                {
                    Sucesso = true,
                    Mensagem = "Categoria atualizada com sucesso",
                    Dados = categoria
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Categoria>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao atualizar categoria",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<bool>> DeletarCategoriaAsync(int id)
        {
            try
            {
                var categoria = await _context.Categorias.FindAsync(id);
                
                if (categoria == null)
                {
                    return new RespostaApi<bool>
                    {
                        Sucesso = false,
                        Mensagem = "Categoria não encontrada"
                    };
                }

                _context.Categorias.Remove(categoria);
                await _context.SaveChangesAsync();

                return new RespostaApi<bool>
                {
                    Sucesso = true,
                    Mensagem = "Categoria deletada com sucesso",
                    Dados = true
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<bool>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao deletar categoria",
                    Erros = new List<string> { ex.Message }
                };
            }
        }
    }
}
