
import { useEffect, useState } from "react";
import { useWebsocket } from "../../WebSocket/websocketContext";


export function useGetOnline(username) {
    const {Websocket, connect} = useWebsocket();
    const [result, setResult] = useState(false);

    useEffect(() => {

        if (!connect || username == null)
            return ;
        const sub = Websocket.subscribe("/topic/online/" + username, (msg) => {
            const body = JSON.parse(msg.body);
            if (body.status === "online")
                setResult(true);
            else
                setResult(false);
        })
        return () => {sub.unsubscribe()}

    }, [connect, username]);
    return result;
}


export default function PlayerImage({ playerdata, size}) {

    const isOnline = useGetOnline(playerdata.username);



    return (
        <div className={`relative size-8 md:size-12 ${size ? "size-14" : ""}`}>
            <img
                className={` rounded-lg object-cover ring-2 ring-gray-500`}
                src={playerdata.image ? playerdata.image : "https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg"}
                alt={playerdata.username}
            />
            <span className={` animate-ping ${isOnline ? "bg-green-600" : "bg-red-600" } w-2 h-2 md:w-3 md:h-3 rounded-full -bottom-1 -right-1 absolute z-50`} hidden={!isOnline}></span>
            <span className={` absolute -bottom-1 -right-1 w-2 h-2 md:w-3 md:h-3 rounded-full flex ${isOnline ? "bg-green-600" : "bg-error_text"} justify-center items-center`}></span>

        </div>
    )
}