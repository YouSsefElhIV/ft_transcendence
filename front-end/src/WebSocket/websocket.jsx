import { Client } from "@stomp/stompjs";

class WebsocketClient {
    constructor() {
        if (WebsocketClient.instance) {
            return (WebsocketClient.instance);
        }

        this.client = new Client();
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        this.client.brokerURL = `${protocol}//${window.location.host}/ws`;
        this.client.reconnectDelay = 5000;
        this.client.heartbeatIncoming = 10000;
        this.client.heartbeatOutgoing = 10000;
        this.client.onConnect = () => {
        };
        this.client.onDisconnect = () => {
        };
        this.client.onWebSocketError = () => {
        };

        WebsocketClient.instance = this;
    }
    activate() {
        if (!this.client.active) {
            this.client.activate();
        } else if (!this.client.connected) {
            this.client.deactivate().then(() => this.client.activate());
        }
    }

    disconnect() {
        if (this.client.active)
            this.client.deactivate();
    }

    subscribe(destination, callback) {
        return this.client.subscribe(destination, callback);
    }

    publish(destination, body) {
        if (!this.client.connected) {
            return false;
        } else if (this.client.connected) {
            const serBody = JSON.stringify(body);
            this.client.publish({ destination: destination, body: serBody });
        }
    }

}

const Websocket = new WebsocketClient();
export default Websocket;

