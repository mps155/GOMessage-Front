import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ChatService } from './services/chat';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html'
})
export class AppComponent implements OnInit{
  // Dados de entrada
  userId = ''; 
  chatId = '';
  conectado = false; // Controle de fluxo

  newMessage = '';
  messages: any[] = [];

  constructor(private chatService: ChatService) {}
  ngOnInit(): void {
    this.chatService.status$.subscribe(valor => {
      this.conectado = valor;
    });
  }

  // Função para "entrar" no chat
  conectar() {
    if (!this.userId || !this.chatId) {
      alert("Por favor, preencha seu ID e o ID do Chat!");
      return;
    }
    this.chatService.startConnection(this.chatId);

    // 1. Busca o histórico de mensagens
    // this.chatService.getMessages(this.chatId, this.userId).subscribe({
    //   next: (msgs) => {
    //     this.messages = msgs;
    //     this.conectado = true; // Muda para a tela de chat
        
    //     // 2. Inicia o SignalR após ter os dados
        
        
    //     // 3. Assina o fluxo de mensagens em tempo real
    //     this.chatService.messages$.subscribe(newMsgs => {
    //       this.messages = newMsgs;
    //     });
    //   },
    //   error: (err) => {
    //     alert("Erro ao conectar. Verifique se os IDs existem no banco ou se a VPN/API está ativa.");
    //     console.error(err);
    //   }
    // });
  }

  enviar() {
    if (!this.newMessage.trim()) return;
    this.chatService.sendMessage(this.chatId, this.userId, this.newMessage).subscribe(() => {
      this.newMessage = '';
    });
  }

  sair() {
    window.location.reload(); // Forma simples de resetar o estado para teste
  }
}