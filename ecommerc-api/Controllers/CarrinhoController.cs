using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EcommercApi.Services;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/carrinho")]
    [Authorize]
    public class CarrinhoController : BaseController
    {
        private readonly IServicoCarrinho _servicoCarrinho;

        public CarrinhoController(IServicoCarrinho servicoCarrinho)
        {
            _servicoCarrinho = servicoCarrinho;
        }

        /// <summary>
        /// Obter carrinho do usuário
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> ObterCarrinho()
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoCarrinho.ObterCarrinhoAsync(usuarioId);
            return Ok(resultado);
        }

        /// <summary>
        /// Adicionar produto ao carrinho
        /// </summary>
        [HttpPost("adicionar")]
        public async Task<IActionResult> AdicionarAoCarrinho([FromBody] AdicionarAoCarrinhoDto adicionarAoCarrinhoDto)
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoCarrinho.AdicionarAoCarrinhoAsync(usuarioId, adicionarAoCarrinhoDto);
            
            if (!resultado.Sucesso)
            {
                return BadRequest(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Atualizar quantidade de item no carrinho
        /// </summary>
        [HttpPut("atualizar")]
        public async Task<IActionResult> AtualizarItem([FromBody] AtualizarItemCarrinhoDto atualizarItemCarrinhoDto)
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoCarrinho.AtualizarItemCarrinhoAsync(usuarioId, atualizarItemCarrinhoDto);
            
            if (!resultado.Sucesso)
            {
                return BadRequest(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Remover produto do carrinho
        /// </summary>
        [HttpDelete("remover/{produtoId}")]
        public async Task<IActionResult> RemoverDoCarrinho(int produtoId)
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoCarrinho.RemoverDoCarrinhoAsync(usuarioId, produtoId);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Limpar carrinho
        /// </summary>
        [HttpDelete("limpar")]
        public async Task<IActionResult> LimparCarrinho()
        {
            var usuarioId = ObterIdUsuario();
            if (usuarioId == 0) return Unauthorized();

            var resultado = await _servicoCarrinho.LimparCarrinhoAsync(usuarioId);
            return Ok(resultado);
        }
    }
}
