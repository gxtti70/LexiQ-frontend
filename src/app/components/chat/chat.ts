import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

type Sender = 'user' | 'ai';

interface ChatMessage {
  sender: Sender;
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
})
export class ChatComponent {
  private readonly api = inject(ApiService);

  messages = signal<ChatMessage[]>([]);
  currentQuestion = signal('');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  canSend = computed(
    () =>
      this.currentQuestion().trim().length > 0 &&
      !this.isLoading()
  );

  send() {
    const question = this.currentQuestion().trim();
    if (!question || this.isLoading()) return;

    this.errorMessage.set(null);
    this.addMessage('user', question);
    this.currentQuestion.set('');
    this.isLoading.set(true);

    this.api.askQuestion(question).subscribe({
      next: (res: any) => { // Le ponemos 'any' temporalmente para leer lo que llegue
        this.isLoading.set(false);
        
        console.log("Datos crudos del servidor:", res); // Clave para ver qué llega en F12

        let finalAnswer = 'No se recibió respuesta del servidor.';

        // 1. Buscamos si viene la propiedad 'answer' (la ideal)
        if (res && res.answer) {
          finalAnswer = res.answer;
        } 
        // 2. Si no viene 'answer' pero sí viene 'retrieved_context' (lo que vimos en tu foto)
        else if (res && res.retrieved_context) {
          // A veces el contexto es un arreglo de textos, otras veces un texto directo
          if (Array.isArray(res.retrieved_context) && res.retrieved_context.length > 0) {
            finalAnswer = "El PDF dice esto (Contexto): " + res.retrieved_context[0];
          } else {
            finalAnswer = "El PDF dice esto (Contexto): " + res.retrieved_context;
          }
        }

        this.addMessage('ai', finalAnswer);
      },
      error: (err) => {
        console.error("Error capturado por Angular:", err);
        this.isLoading.set(false);
        this.errorMessage.set(
          'Ocurrió un error al obtener la respuesta. Intenta de nuevo.'
        );
        this.addMessage(
          'ai',
          'Lo siento, hubo un problema al procesar tu pregunta.'
        );
      },
    });
  }

  onEnter(event: Event) {
    event.preventDefault();
    this.send();
  }

  private addMessage(sender: Sender, text: string) {
    this.messages.update((msgs) => [
      ...msgs,
      { sender, text, timestamp: new Date() },
    ]);
  }

  trackByIndex(index: number) {
    return index;
  }
}