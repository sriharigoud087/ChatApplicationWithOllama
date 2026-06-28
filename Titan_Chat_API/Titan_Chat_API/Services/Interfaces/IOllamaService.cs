namespace Titan_Chat_API.Services.Interfaces
{
    public interface IOllamaService
    {
        Task<string> AskAsync(string prompt);   
    }
}
