using System.Text;
using System.Text.Json;
using Titan_Chat_API.Services.Interfaces;

namespace Titan_Chat_API.Services
{
    public class OllamaService : IOllamaService
    {
        private readonly HttpClient _httpClient;

        public OllamaService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<string> AskAsync(string prompt)
        {
            var requestBody = new
            {
                model = "qwen2.5-coder:7b",
                messages = new[]
                {
                    new
                    {
                        role = "user",
                        content = prompt
                    }
                },
               // stream = false
            };

            var json = JsonSerializer.Serialize(requestBody);

            var content = new StringContent(
                json,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                "http://localhost:11434/api/chat",
                content);

            response.EnsureSuccessStatusCode();

            var responseString = await response.Content.ReadAsStringAsync();

            using var document = JsonDocument.Parse(responseString);

            var result =
                document.RootElement
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString();

            return result ?? "No response";
        }
    }
}


