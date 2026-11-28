import { useEffect } from "react";
import { useWebsocket } from "./websocketContext";

export function HeartBeart() {

    const {Websocket, connect} = useWebsocket();

    useEffect(() => {
        const time = setInterval(() => {
            if (!connect)
                return ;
            Websocket.publish("/app/heartbeart", {});
        }, 5000);

        return () => {clearInterval(time)};

    }, [connect])

    return <></>
}