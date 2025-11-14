using Microsoft.EntityFrameworkCore;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public class PedidoDto
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal ValorTotal { get; set; }
        public string EnderecoEntrega { get; set; } = string.Empty;
        public string FormaPagamento { get; set; } = string.Empty;
        public List<ItemPedidoDto> Itens { get; set; } = new List<ItemPedidoDto>();
        public DateTime CriadoEm { get; set; }
    }

    public class ItemPedidoDto
    {
        public int Id { get; set; }
        public int ProdutoId { get; set; }
        public string NomeProduto { get; set; } = string.Empty;
        public string ImagemProduto { get; set; } = string.Empty;
        public int Quantidade { get; set; }
        public decimal Preco { get; set; }
        public decimal PrecoTotal { get; set; }
    }

    public class CriarPedidoDto
    {
        public string EnderecoEntrega { get; set; } = string.Empty;
        public string FormaPagamento { get; set; } = string.Empty;
    }

    public interface IServicoPedido
    {
        Task<RespostaApi<List<PedidoDto>>> ObterPedidosAsync(int usuarioId);
        Task<RespostaApi<PedidoDto>> ObterPedidoPorIdAsync(int usuarioId, int pedidoId);
        Task<RespostaApi<PedidoDto>> CriarPedidoAsync(int usuarioId, CriarPedidoDto criarPedidoDto);
        Task<IEnumerable<Pedido>> ObterTodosPedidosAsync();
        Task<RespostaApi<Pedido>> AtualizarStatusAsync(int id, string status);
    }

    public class ServicoPedido : IServicoPedido
    {
        private readonly AppDbContext _context;

        public ServicoPedido(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RespostaApi<List<PedidoDto>>> ObterPedidosAsync(int usuarioId)
        {
            try
            {
                var pedidos = await _context.Pedidos
                    .Include(o => o.Itens)
                    .ThenInclude(i => i.Produto)
                    .Where(o => o.UsuarioId == usuarioId)
                    .OrderByDescending(o => o.CriadoEm)
                    .ToListAsync();

                var pedidosDto = pedidos.Select(MapearPedidoParaDto).ToList();

                return new RespostaApi<List<PedidoDto>>
                {
                    Sucesso = true,
                    Mensagem = "Pedidos carregados com sucesso",
                    Dados = pedidosDto
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<List<PedidoDto>>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao carregar pedidos",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<PedidoDto>> ObterPedidoPorIdAsync(int usuarioId, int pedidoId)
        {
            try
            {
                var pedido = await _context.Pedidos
                    .Include(o => o.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstOrDefaultAsync(o => o.Id == pedidoId && o.UsuarioId == usuarioId);

                if (pedido == null)
                {
                    return new RespostaApi<PedidoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Pedido não encontrado"
                    };
                }

                return new RespostaApi<PedidoDto>
                {
                    Sucesso = true,
                    Dados = MapearPedidoParaDto(pedido)
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<PedidoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao buscar pedido",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<PedidoDto>> CriarPedidoAsync(int usuarioId, CriarPedidoDto criarPedidoDto)
        {
            try
            {
                // Buscar carrinho do usuário
                var carrinho = await _context.Carrinhos
                    .Include(c => c.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstOrDefaultAsync(c => c.UsuarioId == usuarioId);

                if (carrinho == null || !carrinho.Itens.Any())
                {
                    return new RespostaApi<PedidoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Carrinho vazio"
                    };
                }

                // Verificar estoque
                foreach (var item in carrinho.Itens)
                {
                    if (item.Produto.Estoque < item.Quantidade)
                    {
                        return new RespostaApi<PedidoDto>
                        {
                            Sucesso = false,
                            Mensagem = $"Estoque insuficiente para {item.Produto.Nome}"
                        };
                    }
                }

                // Criar pedido
                var pedido = new Pedido
                {
                    UsuarioId = usuarioId,
                    Status = "confirmed", // Pedido automaticamente confirmado (simulação)
                    ValorTotal = carrinho.Itens.Sum(i => i.Preco * i.Quantidade),
                    EnderecoEntrega = criarPedidoDto.EnderecoEntrega,
                    FormaPagamento = criarPedidoDto.FormaPagamento,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                };

                _context.Pedidos.Add(pedido);
                await _context.SaveChangesAsync();

                // Criar itens do pedido e atualizar estoque
                foreach (var itemCarrinho in carrinho.Itens)
                {
                    var itemPedido = new ItemPedido
                    {
                        PedidoId = pedido.Id,
                        ProdutoId = itemCarrinho.ProdutoId,
                        Quantidade = itemCarrinho.Quantidade,
                        Preco = itemCarrinho.Preco,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    };

                    _context.ItensPedido.Add(itemPedido);

                    // Atualizar estoque
                    itemCarrinho.Produto.Estoque -= itemCarrinho.Quantidade;
                }

                // Limpar carrinho
                _context.ItensCarrinho.RemoveRange(carrinho.Itens);
                await _context.SaveChangesAsync();

                // Recarregar pedido com produtos
                pedido = await _context.Pedidos
                    .Include(o => o.Itens)
                    .ThenInclude(i => i.Produto)
                    .FirstAsync(o => o.Id == pedido.Id);

                return new RespostaApi<PedidoDto>
                {
                    Sucesso = true,
                    Mensagem = "Pedido criado com sucesso",
                    Dados = MapearPedidoParaDto(pedido)
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<PedidoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao criar pedido",
                    Erros = new List<string> { ex.Message }
                };
            };
        }

        public async Task<IEnumerable<Pedido>> ObterTodosPedidosAsync()
        {
            return await _context.Pedidos
                .Include(p => p.Usuario)
                .Include(p => p.Itens)
                .ThenInclude(i => i.Produto)
                .OrderByDescending(p => p.CriadoEm)
                .ToListAsync();
        }

        public async Task<RespostaApi<Pedido>> AtualizarStatusAsync(int id, string status)
        {
            try
            {
                var pedido = await _context.Pedidos.FindAsync(id);
                
                if (pedido == null)
                {
                    return new RespostaApi<Pedido>
                    {
                        Sucesso = false,
                        Mensagem = "Pedido não encontrado"
                    };
                }

                // Validar status
                var statusValidos = new[] { "pendente", "confirmado", "enviado", "entregue", "cancelado" };
                if (!statusValidos.Contains(status.ToLower()))
                {
                    return new RespostaApi<Pedido>
                    {
                        Sucesso = false,
                        Mensagem = "Status inválido"
                    };
                }

                pedido.Status = status;
                pedido.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return new RespostaApi<Pedido>
                {
                    Sucesso = true,
                    Mensagem = "Status do pedido atualizado com sucesso",
                    Dados = pedido
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Pedido>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao atualizar status do pedido",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        private PedidoDto MapearPedidoParaDto(Pedido pedido)
        {
            var itens = pedido.Itens.Select(i => new ItemPedidoDto
            {
                Id = i.Id,
                ProdutoId = i.ProdutoId,
                NomeProduto = i.Produto?.Nome ?? "",
                ImagemProduto = i.Produto?.ImagemPrincipal ?? "",
                Quantidade = i.Quantidade,
                Preco = i.Preco,
                PrecoTotal = i.Preco * i.Quantidade
            }).ToList();

            return new PedidoDto
            {
                Id = pedido.Id,
                UsuarioId = pedido.UsuarioId,
                Status = pedido.Status,
                ValorTotal = pedido.ValorTotal,
                EnderecoEntrega = pedido.EnderecoEntrega,
                FormaPagamento = pedido.FormaPagamento,
                Itens = itens,
                CriadoEm = pedido.CriadoEm
            };
        }
    }
}
