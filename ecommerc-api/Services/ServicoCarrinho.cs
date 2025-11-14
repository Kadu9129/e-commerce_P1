using Microsoft.EntityFrameworkCore;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public class CarrinhoDto
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public List<ItemCarrinhoDto> Itens { get; set; } = new List<ItemCarrinhoDto>();
        public decimal ValorTotal { get; set; }
    }

    public class ItemCarrinhoDto
    {
        public int Id { get; set; }
        public int ProdutoId { get; set; }
        public string NomeProduto { get; set; } = string.Empty;
        public string ImagemProduto { get; set; } = string.Empty;
        public int Quantidade { get; set; }
        public decimal Preco { get; set; }
        public decimal PrecoTotal { get; set; }
    }

    public class AdicionarAoCarrinhoDto
    {
        public int ProdutoId { get; set; }
        public int Quantidade { get; set; } = 1;
    }

    public class AtualizarItemCarrinhoDto
    {
        public int ProdutoId { get; set; }
        public int Quantidade { get; set; }
    }

    public interface IServicoCarrinho
    {
        Task<RespostaApi<CarrinhoDto>> ObterCarrinhoAsync(int usuarioId);
        Task<RespostaApi<CarrinhoDto>> AdicionarAoCarrinhoAsync(int usuarioId, AdicionarAoCarrinhoDto adicionarAoCarrinhoDto);
        Task<RespostaApi<CarrinhoDto>> AtualizarItemCarrinhoAsync(int usuarioId, AtualizarItemCarrinhoDto atualizarItemCarrinhoDto);
        Task<RespostaApi<object>> RemoverDoCarrinhoAsync(int usuarioId, int produtoId);
        Task<RespostaApi<object>> LimparCarrinhoAsync(int usuarioId);
    }

    public class ServicoCarrinho : IServicoCarrinho
    {
        private readonly AppDbContext _context;

        public ServicoCarrinho(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RespostaApi<CarrinhoDto>> ObterCarrinhoAsync(int usuarioId)
        {
            try
            {
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null)
                {
                    // Criar carrinho se não existir
                    carrinho = new Carrinho
                    {
                        UsuarioId = usuarioId,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    };
                    _context.Carrinhos.Add(carrinho);
                    await _context.SaveChangesAsync();
                }

                var carrinhoDto = MapearCarrinhoParaDto(carrinho);

                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = true,
                    Mensagem = "Carrinho carregado com sucesso",
                    Dados = carrinhoDto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao carregar carrinho",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<CarrinhoDto>> AdicionarAoCarrinhoAsync(int usuarioId, AdicionarAoCarrinhoDto adicionarAoCarrinhoDto)
        {
            try
            {
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null)
                {
                    carrinho = new Carrinho
                    {
                        UsuarioId = usuarioId,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    };
                    _context.Carrinhos.Add(carrinho);
                    await _context.SaveChangesAsync();
                }

                var produto = await _context.Produtos.FindAsync(adicionarAoCarrinhoDto.ProdutoId);
                if (produto == null)
                {
                    return new RespostaApi<CarrinhoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Produto não encontrado"
                    };
                }

                if (produto.Estoque < adicionarAoCarrinhoDto.Quantidade)
                {
                    return new RespostaApi<CarrinhoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Estoque insuficiente"
                    };
                }

                var itemExistente = carrinho.Itens.FirstOrDefault(i => i.ProdutoId == adicionarAoCarrinhoDto.ProdutoId);

                if (itemExistente != null)
                {
                    itemExistente.Quantidade += adicionarAoCarrinhoDto.Quantidade;
                    itemExistente.AtualizadoEm = DateTime.UtcNow;
                }
                else
                {
                    var itemCarrinho = new ItemCarrinho
                    {
                        CarrinhoId = carrinho.Id,
                        ProdutoId = adicionarAoCarrinhoDto.ProdutoId,
                        Quantidade = adicionarAoCarrinhoDto.Quantidade,
                        Preco = produto.Preco,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    };
                    carrinho.Itens.Add(itemCarrinho);
                }

                carrinho.AtualizadoEm = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                // Recarregar com produtos
                carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstAsync(c => c.Id == carrinho.Id);

                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = true,
                    Mensagem = "Produto adicionado ao carrinho",
                    Dados = MapearCarrinhoParaDto(carrinho)
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao adicionar produto ao carrinho",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<CarrinhoDto>> AtualizarItemCarrinhoAsync(int usuarioId, AtualizarItemCarrinhoDto atualizarItemCarrinhoDto)
        {
            try
            {
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null)
                {
                    return new RespostaApi<CarrinhoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Carrinho não encontrado"
                    };
                }

                var itemCarrinho = carrinho.Itens.FirstOrDefault(i => i.ProdutoId == atualizarItemCarrinhoDto.ProdutoId);
                if (itemCarrinho == null)
                {
                    return new RespostaApi<CarrinhoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Item não encontrado no carrinho"
                    };
                }

                if (atualizarItemCarrinhoDto.Quantidade <= 0)
                {
                    _context.ItensCarrinho.Remove(itemCarrinho);
                }
                else
                {
                    itemCarrinho.Quantidade = atualizarItemCarrinhoDto.Quantidade;
                    itemCarrinho.AtualizadoEm = DateTime.UtcNow;
                }

                carrinho.AtualizadoEm = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                // Recarregar
                carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstAsync(c => c.Id == carrinho.Id);

                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = true,
                    Mensagem = "Carrinho atualizado",
                    Dados = MapearCarrinhoParaDto(carrinho)
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<CarrinhoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao atualizar carrinho",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<object>> RemoverDoCarrinhoAsync(int usuarioId, int produtoId)
        {
            try
            {
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null)
                {
                    return new RespostaApi<object>
                    {
                        Sucesso = false,
                        Mensagem = "Carrinho não encontrado"
                    };
                }

                var itemCarrinho = carrinho.Itens.FirstOrDefault(i => i.ProdutoId == produtoId);
                if (itemCarrinho == null)
                {
                    return new RespostaApi<object>
                    {
                        Sucesso = false,
                        Mensagem = "Item não encontrado no carrinho"
                    };
                }

                _context.ItensCarrinho.Remove(itemCarrinho);
                carrinho.AtualizadoEm = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                return new RespostaApi<object>
                {
                    Sucesso = true,
                    Mensagem = "Item removido do carrinho"
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<object>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao remover item do carrinho",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<object>> LimparCarrinhoAsync(int usuarioId)
        {
            try
            {
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null)
                {
                    return new RespostaApi<object>
                    {
                        Sucesso = false,
                        Mensagem = "Carrinho não encontrado"
                    };
                }

                _context.ItensCarrinho.RemoveRange(carrinho.Itens);
                carrinho.AtualizadoEm = DateTime.UtcNow;
                await _context.SaveChangesAsync();

                return new RespostaApi<object>
                {
                    Sucesso = true,
                    Mensagem = "Carrinho limpo"
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<object>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao limpar carrinho",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        private CarrinhoDto MapearCarrinhoParaDto(Carrinho carrinho)
        {
            var itens = carrinho.Itens.Select(i => new ItemCarrinhoDto
            {
                Id = i.Id,
                ProdutoId = i.ProdutoId,
                NomeProduto = i.Produto?.Nome ?? "",
                ImagemProduto = i.Produto?.ImagemPrincipal ?? "",
                Quantidade = i.Quantidade,
                Preco = i.Preco,
                PrecoTotal = i.Preco * i.Quantidade
            }).ToList();

            return new CarrinhoDto
            {
                Id = carrinho.Id,
                UsuarioId = carrinho.UsuarioId,
                Itens = itens,
                ValorTotal = itens.Sum(i => i.PrecoTotal)
            };
        }
    }
}
