using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EcommercApi.Services;
using EcommercApi.DTOs;
using EcommercApi.Models;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/admin")]
    [Authorize(Roles = "admin")]
    public class AdminController : ControllerBase
    {
        private readonly IServicoProduto _servicoProduto;
        private readonly IServicoCategoria _servicoCategoria;
        private readonly IServicoUsuario _servicoUsuario;
        private readonly IServicoPedido _servicoPedido;

        public AdminController(
            IServicoProduto servicoProduto,
            IServicoCategoria servicoCategoria,
            IServicoUsuario servicoUsuario,
            IServicoPedido servicoPedido)
        {
            _servicoProduto = servicoProduto;
            _servicoCategoria = servicoCategoria;
            _servicoUsuario = servicoUsuario;
            _servicoPedido = servicoPedido;
        }

        // ===================
        // DASHBOARD
        // ===================

        /// <summary>
        /// Obter estatísticas gerais do dashboard
        /// </summary>
        [HttpGet("dashboard/estatisticas")]
        public async Task<IActionResult> ObterEstatisticas()
        {
            var produtos = await _servicoProduto.ObterTodosProdutosAsync();
            var categorias = await _servicoCategoria.ObterTodasCategoriasAsync();
            var usuarios = await _servicoUsuario.ObterTodosUsuariosAsync();

            var estatisticas = new
            {
                TotalProdutos = produtos.Count(),
                ProdutosAtivos = produtos.Count(p => p.Ativo),
                ProdutosInativos = produtos.Count(p => !p.Ativo),
                ProdutosEmDestaque = produtos.Count(p => p.Destaque),
                TotalCategorias = categorias.Count(),
                TotalUsuarios = usuarios.Count(),
                UsuariosAtivos = usuarios.Count(u => u.Ativo)
            };

            return Ok(new RespostaApi<object> 
            { 
                Sucesso = true, 
                Dados = estatisticas 
            });
        }

        // ===================
        // PRODUTOS
        // ===================

        /// <summary>
        /// Criar novo produto (Admin)
        /// </summary>
        [HttpPost("produtos")]
        public async Task<IActionResult> CriarProduto([FromBody] CriarProdutoDto dto)
        {
            var resultado = await _servicoProduto.CriarProdutoAsync(dto);
            
            if (!resultado.Sucesso || resultado.Dados == null)
            {
                return BadRequest(resultado);
            }

            return CreatedAtAction(nameof(ObterProdutoPorId), new { id = resultado.Dados.Id }, resultado);
        }

        /// <summary>
        /// Atualizar produto (Admin)
        /// </summary>
        [HttpPut("produtos/{id}")]
        public async Task<IActionResult> AtualizarProduto(int id, [FromBody] AtualizarProdutoDto dto)
        {
            var resultado = await _servicoProduto.AtualizarProdutoAsync(id, dto);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Deletar produto (Admin)
        /// </summary>
        [HttpDelete("produtos/{id}")]
        public async Task<IActionResult> DeletarProduto(int id)
        {
            var resultado = await _servicoProduto.DeletarProdutoAsync(id);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Obter produto por ID (usa endpoint público)
        /// </summary>
        private async Task<IActionResult> ObterProdutoPorId(int id)
        {
            var resultado = await _servicoProduto.ObterProdutoPorIdAsync(id);
            return Ok(resultado);
        }

        // ===================
        // CATEGORIAS
        // ===================

        /// <summary>
        /// Criar nova categoria (Admin)
        /// </summary>
        [HttpPost("categorias")]
        public async Task<IActionResult> CriarCategoria([FromBody] CriarCategoriaDto dto)
        {
            var resultado = await _servicoCategoria.CriarCategoriaAsync(dto);
            
            if (!resultado.Sucesso || resultado.Dados == null)
            {
                return BadRequest(resultado);
            }

            return CreatedAtAction(nameof(ObterCategoriaPorId), new { id = resultado.Dados.Id }, resultado);
        }

        /// <summary>
        /// Atualizar categoria (Admin)
        /// </summary>
        [HttpPut("categorias/{id}")]
        public async Task<IActionResult> AtualizarCategoria(int id, [FromBody] AtualizarCategoriaDto dto)
        {
            var resultado = await _servicoCategoria.AtualizarCategoriaAsync(id, dto);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Deletar categoria (Admin)
        /// </summary>
        [HttpDelete("categorias/{id}")]
        public async Task<IActionResult> DeletarCategoria(int id)
        {
            var resultado = await _servicoCategoria.DeletarCategoriaAsync(id);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        private async Task<IActionResult> ObterCategoriaPorId(int id)
        {
            var resultado = await _servicoCategoria.ObterCategoriaPorIdAsync(id);
            return Ok(resultado);
        }

        // ===================
        // USUÁRIOS
        // ===================

        /// <summary>
        /// Listar todos os usuários (Admin)
        /// </summary>
        [HttpGet("usuarios")]
        public async Task<IActionResult> ListarUsuarios(
            [FromQuery] string? busca,
            [FromQuery] string? papel,
            [FromQuery] bool? ativo)
        {
            var usuarios = await _servicoUsuario.ObterTodosUsuariosAsync();

            // Filtrar
            if (!string.IsNullOrEmpty(busca))
            {
                usuarios = usuarios.Where(u => 
                    u.Nome.Contains(busca, StringComparison.OrdinalIgnoreCase) ||
                    u.Email.Contains(busca, StringComparison.OrdinalIgnoreCase)
                ).ToList();
            }

            if (!string.IsNullOrEmpty(papel))
            {
                usuarios = usuarios.Where(u => u.Papel == papel).ToList();
            }

            if (ativo.HasValue)
            {
                usuarios = usuarios.Where(u => u.Ativo == ativo.Value).ToList();
            }

            return Ok(new { sucesso = true, dados = usuarios });
        }

        /// <summary>
        /// Atualizar usuário (Admin)
        /// </summary>
        [HttpPut("usuarios/{id}")]
        public async Task<IActionResult> AtualizarUsuario(int id, [FromBody] AtualizarUsuarioDto dto)
        {
            var resultado = await _servicoUsuario.AtualizarUsuarioAsync(id, dto);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Ativar/Desativar usuário (Admin)
        /// </summary>
        [HttpPatch("usuarios/{id}/status")]
        public async Task<IActionResult> AlterarStatusUsuario(int id, [FromBody] AlterarStatusDto dto)
        {
            var resultado = await _servicoUsuario.AlterarStatusAsync(id, dto.Ativo);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Alterar papel do usuário (Admin)
        /// </summary>
        [HttpPatch("usuarios/{id}/papel")]
        public async Task<IActionResult> AlterarPapelUsuario(int id, [FromBody] AlterarPapelDto dto)
        {
            var resultado = await _servicoUsuario.AlterarPapelAsync(id, dto.Papel);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        // ===================
        // PEDIDOS
        // ===================

        /// <summary>
        /// Listar todos os pedidos (Admin)
        /// </summary>
        [HttpGet("pedidos")]
        public async Task<IActionResult> ListarPedidos(
            [FromQuery] string? busca,
            [FromQuery] string? status)
        {
            var pedidos = await _servicoPedido.ObterTodosPedidosAsync();

            // Filtrar
            if (!string.IsNullOrEmpty(busca))
            {
                pedidos = pedidos.Where(p => 
                    p.Id.ToString().Contains(busca) ||
                    p.Usuario.Nome.Contains(busca, StringComparison.OrdinalIgnoreCase) ||
                    p.Usuario.Email.Contains(busca, StringComparison.OrdinalIgnoreCase)
                ).ToList();
            }

            if (!string.IsNullOrEmpty(status))
            {
                pedidos = pedidos.Where(p => p.Status.ToString() == status).ToList();
            }

            return Ok(new { sucesso = true, dados = pedidos });
        }

        /// <summary>
        /// Atualizar status do pedido (Admin)
        /// </summary>
        [HttpPatch("pedidos/{id}/status")]
        public async Task<IActionResult> AtualizarStatusPedido(int id, [FromBody] AtualizarStatusPedidoDto dto)
        {
            var resultado = await _servicoPedido.AtualizarStatusAsync(id, dto.Status);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }
    }
}
