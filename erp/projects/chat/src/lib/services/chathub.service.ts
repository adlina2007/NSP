import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { StorageService, environment } from 'common-services';

@Injectable()
export class ChatHubService {

    private hubConnection: signalR.HubConnection;
    private readonly url = environment.chatHub;

    constructor(private storageService: StorageService) {
        //let profile = JSON.parse(this.storageService.read('profile'));

        // this.connection = new signalR.HubConnectionBuilder()
        //     .withUrl(this.url, {
        //         accessTokenFactory: () => profile.accessToken || '',
        //         skipNegotiation: true,
        //         transport: signalR.HttpTransportType.WebSockets
        //     })
        //     .build();
        
        this.startConnection();
    }

    public async startConnection(): Promise<void> {
        
        this.hubConnection = new signalR.HubConnectionBuilder()
            .withUrl(this.url, {
                accessTokenFactory: () => JSON.parse(this.storageService.read('profile')).accessToken || '',
                skipNegotiation: true,
                transport: signalR.HttpTransportType.WebSockets
            })
            .configureLogging(signalR.LogLevel.Information)
            .build();

        this.hubConnection
            .start()
            .then(() => {
                console.log('SignalR connection started');
                //this.requestNotificationPermission();
            })
            .catch(err => console.error('Error connecting ChatHub to SignalR:', err));
        this.hubConnection.onclose(error => {
            console.error('Connection closed:', error);
        });

        this.hubConnection.on('ReceiveTaskReminder', (user, message) => {
            //this.messageReceived$.next({ user, message });
            console.log(`Received message from ${user}: ${message}`); // <== log here
            // this.showNotification(user, message);
        });
    }

    public addMessageListener(callback: (username: string, message: string) => void): void {
        this.hubConnection.on("messageReceived", callback);
    }

    public addCloseListener(callback: (error: Error | undefined) => void): void {
        this.hubConnection.onclose(callback);
    }

    public sendMessage(receiver: string, message: string): Promise<void> {
        return this.hubConnection.send("SendMessageToUser", receiver, message);
    }
}
