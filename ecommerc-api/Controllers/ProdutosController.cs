using Microsoft.AspNetCore.Mvc;
using EcommercApi.Services;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/produtos")]
    public class ProdutosController : ControllerBase
    {
        private readonly IServicoProduto _servicoProduto;

        public ProdutosController(IServicoProduto servicoProduto)
        {
            _servicoProduto = servicoProduto;
        }

        /// <summary>
        /// Listar produtos com filtros e paginação
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> ListarProdutos(
            [FromQuery] int? categoriaId,
            [FromQuery] string? busca,
            [FromQuery] decimal? precoMinimo,
            [FromQuery] decimal? precoMaximo,
            [FromQuery] int pagina = 1,
            [FromQuery] int tamanhoPagina = 12)
        {
            var resultado = await _servicoProduto.ObterProdutosAsync(categoriaId, busca, precoMinimo, precoMaximo, pagina, tamanhoPagina);
            return Ok(resultado);
        }

        /// <summary>
        /// Obter produto por ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> ObterProdutoPorId(int id)
        {
            var resultado = await _servicoProduto.ObterProdutoPorIdAsync(id);

            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Obter produto por slug
        /// </summary>
        [HttpGet("slug/{slug}")]
        public async Task<IActionResult> ObterProdutoPorSlug(string slug)
        {
            var resultado = await _servicoProduto.ObterProdutoPorSlugAsync(slug);

            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }
    }
}
