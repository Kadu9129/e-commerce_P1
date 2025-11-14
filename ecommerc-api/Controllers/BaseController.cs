using Microsoft.AspNetCore.Mvc;
using EcommercApi.DTOs;

namespace EcommercApi.Controllers
{
    /// <summary>
    /// Classe base para controllers que precisam de funcionalidades comuns
    /// </summary>
    public abstract class BaseController : ControllerBase
    {
        /// <summary>
        /// Obter ID do usuário autenticado a partir do token JWT
        /// </summary>
        protected int ObterIdUsuario()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            return userIdClaim != null && int.TryParse(userIdClaim.Value, out int userId) ? userId : 0;
        }

        /// <summary>
        /// Retornar erro de validação do ModelState
        /// </summary>
        protected IActionResult ErroValidacao(string mensagem = "Dados inválidos")
        {
            return BadRequest(new RespostaApi<object>
            {
                Sucesso = false,
                Mensagem = mensagem,
                Erros = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage)).ToList()
            });
        }
    }
}
