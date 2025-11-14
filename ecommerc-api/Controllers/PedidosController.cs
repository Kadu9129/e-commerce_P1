using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EcommercApi.Services;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/pedidos")]
    [Authorize]
    public class PedidosController : BaseController
    {
        private readonly IServicoPedido _servicoPedido;

        public PedidosController(IServicoPedido servicoPedido)
        {
            _servicoPedido = servicoPedido;
        }

        /// <summary>
        /// Listar pedidos do usuário
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> ListarPedidos()
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoPedido.ObterPedidosAsync(usuarioId);
            return Ok(resultado);
        }

        /// <summary>
        /// Obter detalhes de um pedido
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> ObterPedido(int id)
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoPedido.ObterPedidoPorIdAsync(usuarioId, id);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Criar novo pedido a partir do carrinho
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> CriarPedido([FromBody] CriarPedidoDto criarPedidoDto)
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoPedido.CriarPedidoAsync(usuarioId, criarPedidoDto);
            
            if (!resultado.Sucesso)
            {
                return BadRequest(resultado);
            }

            return Ok(resultado);
        }
    }
}
