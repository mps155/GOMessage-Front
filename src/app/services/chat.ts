import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiUrl = 'https://localhost:7123/api'; // Sua porta do .NET
  private hubConnection!: signalR.HubConnection;

  // O BehaviorSubject mantém a lista de mensagens viva e reativa
  private messagesSource = new BehaviorSubject<any[]>([]);
  public messages$ = this.messagesSource.asObservable();

  private connectionStatus = new BehaviorSubject<boolean>(false);
  public status$ = this.connectionStatus.asObservable();

  constructor(private http: HttpClient) { }

  // Inicia o SignalR
  public startConnection(chatId: string) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7123/hubs/chat')
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start()
      .then(() => {
        console.log('Conectado ao SignalR');
        this.joinChatGroup(chatId);

      })
      .catch(err => this.changeConnectionStatus(true));

    // Escuta o evento que definimos no .NET
    this.hubConnection.on('ReceiveMessage', (message) => {
      const currentMessages = this.messagesSource.getValue();
      this.messagesSource.next([...currentMessages, message]);
    });
  }

  public joinChatGroup(chatId: string) {
    this.hubConnection.invoke('JoinChatGroup', chatId);
    this.changeConnectionStatus(true);
  }

  // Métodos HTTP para sua API
  getMessages(chatId: string, userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/chats/${chatId}/messages?userId=${userId}`);
  }

  sendMessage(chatId: string, senderId: string, content: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/chats/${chatId}/messages`, { senderId, content });
  }

  changeConnectionStatus(newConnectionStatus: boolean) {
    this.connectionStatus.next(newConnectionStatus);
  }
}