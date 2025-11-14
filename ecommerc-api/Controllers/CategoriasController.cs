using Microsoft.AspNetCore.Mvc;
using EcommercApi.Services;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/categorias")]
    public class CategoriasController : ControllerBase
    {
        private readonly IServicoCategoria _servicoCategoria;

        public CategoriasController(IServicoCategoria servicoCategoria)
        {
            _servicoCategoria = servicoCategoria;
        }

        /// <summary>
        /// Listar todas as categorias
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> ListarCategorias()
        {
            var resultado = await _servicoCategoria.ObterCategoriasAsync();
            return Ok(resultado);
        }

        /// <summary>
        /// Obter categoria por ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> ObterCategoriaPorId(int id)
        {
            var resultado = await _servicoCategoria.ObterCategoriaPorIdAsync(id);

            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }
    }
}
