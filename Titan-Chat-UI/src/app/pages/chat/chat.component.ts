
import { Component, signal, computed, ElementRef, ViewChild, AfterViewChecked, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AiChatService } from '../../services/ai-chat.service';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('inputElement') inputElement!: ElementRef;

  private router = inject(Router);
  private aiChatService = inject(AiChatService);

  messages = signal<Message[]>([]);
  inputMessage = signal('');
  isStreaming = signal(false);
  currentStreamingContent = signal('');
  selectedModel = signal('llama3');

  availableModels = [
    { id: 'qwen2.5-coder:7b', name: 'Qwen Coder' },
    { id: 'llama3', name: 'Llama 3' },
    { id: 'mistral', name: 'Mistral' },
    { id: 'codellama', name: 'CodeLlama' },
    { id: 'phi3', name: 'Phi-3' }
  ];

  private shouldScroll = false;

  messageList = computed(() => this.messages());

  ngOnInit(): void {
    this.addWelcomeMessage();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  private addWelcomeMessage(): void {
    this.messages.set([{
      id: this.generateId(),
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. How can I help you today?'
    }]);
  }

  sendMessage(): void {
    const content = this.inputMessage().trim();
    if (!content || this.isStreaming()) return;

    const userMessage: Message = {
      id: this.generateId(),
      role: 'user',
      content
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.inputMessage.set('');
    this.shouldScroll = true;

    this.callOllamaAPI(content);
  }

  private async callOllamaAPI(userMessage: string): Promise<void> {
    this.isStreaming.set(true);

    const assistantMessage: Message = {
      id: this.generateId(),
      role: 'assistant',
      content: '',
      streaming: true
    };

    this.messages.update(msgs => [...msgs, assistantMessage]);
    this.shouldScroll = true;

    this.aiChatService.chat(userMessage).subscribe({
      next: (response) => {
        const assistantContent = response.response || response.message?.content || 'No response from model';
        this.streamResponse(assistantContent);
      },
      error: (error) => {
        const errorMessage = error instanceof Error ? error.message : 'Failed to connect to AI service';
        this.messages.update(msgs => {
          const lastMsg = msgs[msgs.length - 1];
          if (lastMsg && lastMsg.streaming) {
            const updated = [...msgs];
            updated[msgs.length - 1] = { ...lastMsg, content: `Error: ${errorMessage}. Make sure the AI service is running on localhost:7090`, streaming: false };
            return updated;
          }
          return msgs;
        });
        this.isStreaming.set(false);
        this.currentStreamingContent.set('');
        this.shouldScroll = true;
      }
    });
  }

  private streamResponse(fullResponse: string): void {
    let index = 0;
    const streamInterval = setInterval(() => {
      if (index < fullResponse.length) {
        this.currentStreamingContent.update(c => c + fullResponse[index]);
        this.messages.update(msgs => {
          const lastMsg = msgs[msgs.length - 1];
          if (lastMsg && lastMsg.streaming) {
            const updated = [...msgs];
            updated[msgs.length - 1] = { ...lastMsg, content: this.currentStreamingContent() };
            return updated;
          }
          return msgs;
        });
        this.shouldScroll = true;
        index++;
      } else {
        clearInterval(streamInterval);
        this.finishStreaming();
      }
    }, 30);
  }

  private finishStreaming(): void {
    this.messages.update(msgs => {
      const lastMsg = msgs[msgs.length - 1];
      if (lastMsg && lastMsg.streaming) {
        const updated = [...msgs];
        updated[msgs.length - 1] = { ...lastMsg, streaming: false };
        return updated;
      }
      return msgs;
    });
    this.isStreaming.set(false);
    this.currentStreamingContent.set('');
    this.shouldScroll = true;
  }

  private scrollToBottom(): void {
    if (this.messagesContainer) {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  goToWelcome(): void {
    this.router.navigate(['/']);
  }

  clearChat(): void {
    this.messages.set([]);
    this.addWelcomeMessage();
  }
}