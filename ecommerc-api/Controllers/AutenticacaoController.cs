using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using EcommercApi.DTOs;
using EcommercApi.Services;

namespace EcommercApi.Controllers
{
    [ApiController]
    [Route("api/v1/autenticacao")]
    public class AutenticacaoController : BaseController
    {
        private readonly IServicoAutenticacao _servicoAutenticacao;

        public AutenticacaoController(IServicoAutenticacao servicoAutenticacao)
        {
            _servicoAutenticacao = servicoAutenticacao;
        }

        /// <summary>
        /// Registrar novo usuário
        /// </summary>
        [HttpPost("registrar")]
        public async Task<IActionResult> Registrar([FromBody] RegistroDto registroDto)
        {
            if (!ModelState.IsValid)
                return ErroValidacao();

            var resultado = await _servicoAutenticacao.RegistrarAsync(registroDto);
            
            if (!resultado.Sucesso)
            {
                return BadRequest(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Fazer login
        /// </summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
                return ErroValidacao();

            var resultado = await _servicoAutenticacao.LoginAsync(loginDto);
            
            if (!resultado.Sucesso)
            {
                return Unauthorized(resultado);
            }

            return Ok(resultado);
        }

        /// <summary>
        /// Obter dados do usuário autenticado
        /// </summary>
        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> ObterDadosUsuario()
        {
            var usuarioIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(usuarioIdClaim) || !int.TryParse(usuarioIdClaim, out int usuarioId))
            {
                return Unauthorized(new RespostaApi<object>
                {
                    Sucesso = false,
                    Mensagem = "Usuário não autenticado"
                });
            }

            var resultado = await _servicoAutenticacao.ObterUsuarioPorIdAsync(usuarioId);
            
            if (!resultado.Sucesso)
            {
                return NotFound(resultado);
            }

            return Ok(resultado);
        }
    }
}
