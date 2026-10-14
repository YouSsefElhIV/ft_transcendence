
import { useEffect, useState } from "react";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { usePlayer } from "../../store/playerStore";


export default function PlayerImage({ playerdata, size}) {

    const { Websocket, connect } = useWebsocket();
    const username = usePlayer.getState().username;
    const [online, setOnline] = useState(username === playerdata.username);


    useEffect(() => {
        if (!connect || username === playerdata.username)
            return ;
        const sub = Websocket.subscribe("/topic/online/" + playerdata.username, (msg) => {
            console.log(JSON.parse(msg.body));
            const body = JSON.parse(msg.body);

            if (body.status === "online")
                setOnline(true);
            else
                setOnline(false);
        })
        return () => { sub.unsubscribe() }
    }, [playerdata.username, connect]);



    return (
        <div className={`relative size-8 md:size-12 ${size ? "size-14" : ""}`}>
            <img
                className={` rounded-lg object-cover ring-2 ring-gray-500`}
                src={playerdata.image ? playerdata.image : "https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg"}
                alt={playerdata.username}
            />
            <span className={` animate-ping ${online ? "bg-green-600" : "bg-red-600" } w-2 h-2 md:w-3 md:h-3 rounded-full -bottom-1 -right-1 absolute`} hidden={!online}></span>
            <span className={` absolute -bottom-1 -right-1 w-2 h-2 md:w-3 md:h-3 rounded-full flex ${online ? "bg-green-600" : "bg-error_text"} justify-center items-center`}></span>

        </div>
    )
}