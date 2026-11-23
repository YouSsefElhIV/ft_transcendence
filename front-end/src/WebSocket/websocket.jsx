import { Client } from "@stomp/stompjs";
import { toast } from "sonner";

class WebsocketClient {
    constructor() {
        if (WebsocketClient.instance) {
            return (WebsocketClient.instance);
        }

        this.client = new Client();
        // this.client.brokerURL = "/ws";
        // this.client.brokerURL = "ws://localhost:8080/ws"
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        this.client.brokerURL = `${protocol}//${window.location.host}/ws`;
        this.client.reconnectDelay = 5000;
        this.client.heartbeatIncoming = 10000;
        this.client.heartbeatOutgoing = 10000;
        this.client.onConnect = () => {
            console.log("STOMP Connected");
            console.log("****************************");
        };
        this.client.onDisconnect = () => {
            console.log("STOMP Disconnected");
        };
        this.client.onStompError = (frame) => {
            // // console.error("STOMP Error", frame);
            // if (/auth|token|jwt/i.test(frame.headers?.message ?? ''))
            //     // this.client.deactivate();
            //     window.location.href = "/login";
        };
        this.client.onWebSocketError = () => {
            console.warn("[STOMP] Connection lost, retrying...");
        };

        WebsocketClient.instance = this;
    }

    // activate() {
    //     if (!this.client.active)
    //         this.client.activate();
    // }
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
            console.warn("[STOMP] publish skipped while disconnected:", destination);
            return false;
        } else if (this.client.connected) {
            const serBody = JSON.stringify(body);
            this.client.publish({ destination: destination, body: serBody });
        }
    }

}

const Websocket = new WebsocketClient();
export default Websocket;

