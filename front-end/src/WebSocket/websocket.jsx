import { Client } from "@stomp/stompjs";

class WebsocketClient {
    constructor() {
        if (WebsocketClient.instance) {
            return (WebsocketClient.instance);
        }

        this.client = new Client();
        this.client.brokerURL = "ws://localhost:8080/ws";
        this.client.reconnectDelay = 10000;
        this.client.heartbeatIncoming = 10000;
        this.client.heartbeatOutgoing = 10000;
        this.client.onConnect = () => {
            console.log("STOMP Connected");
            setConnected(true);
        };
        this.client.onDisconnect = () => {
            console.log("STOMP Disconnected");
        };
        this.client.onStompError = () => {
            console.error("STOMP Error", frame);
        };
        WebsocketClient.instance = this;
    }

    activate() {
        if (!this.client.active)
            this.client.activate();
    }

    disconnect() {
        if (this.client.active)
            this.client.deactivate();
    }

    subscribe(destination, callback) {
        return this.client.subscribe(destination, callback);
    }

    publish(destination, body) {
        console.log("LSJDKLJFDKLSJFLDKSFJ");
        if (this.client.connected) {
            const serBody = JSON.stringify(body);
            this.client.publish({ destination: destination, body: serBody});
        }
    }

}

const Websocket = new WebsocketClient();
export default Websocket;