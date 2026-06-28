using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Titan_Chat_API.Models;
using Titan_Chat_API.Services.Interfaces;

namespace Titan_Chat_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AIController : ControllerBase
    {
        private readonly IOllamaService _ollamaService;

        public AIController(IOllamaService ollamaService)
        {
            _ollamaService = ollamaService;
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat(
            [FromBody] ChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return BadRequest("Prompt is required");
            }

            var response =
                await _ollamaService.AskAsync(request.Prompt);

            return Ok(new
            {
                response
            });
        }
    }
}
