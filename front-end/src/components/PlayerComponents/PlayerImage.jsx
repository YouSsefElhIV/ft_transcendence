
import { useEffect, useState } from "react";
import { useWebsocket } from "../../WebSocket/websocketContext";
import api from "../AuthComponents/axiosInstance";


// export function useGetOnline(username) {
//     const {Websocket, connect} = useWebsocket();
//     const [result, setResult] = useState(false);

//     useEffect(() => {

//         if (!connect || username == null)
//             return ;
//         const sub = Websocket.subscribe("/topic/online/" + username, (msg) => {
//             const body = JSON.parse(msg.body);
//             if (body.status === "online")
//                 setResult(true);
//             else
//                 setResult(false);
//         })
//         return () => {sub.unsubscribe()}

//     }, [connect, username]);
//     return result;
// }


// export default function PlayerImage({ playerdata, size}) {

//     const isOnline = useGetOnline(playerdata.username);

//     return (
//         <div className={`relative size-8 md:size-12 ${size ? "size-14" : ""}`}>
//             <img
//                 className={` rounded-lg object-cover ring-2 ring-gray-500`}
//                 src={playerdata.image ? playerdata.image : "https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg"}
//                 alt={playerdata.username}
//                 onError={(e) => {
//                     e.target.src = "https://previews.123rf.com/images/rms164/rms1641504/rms164150400011/38672644-vector-error-icon.jpg"
//                 }}
//             />
//             {/* <span className={` border ${isOnline ? "bg-green-600" : "" } w-2 h-2 md:w-3 md:h-3 rounded-full -bottom-1 -right-1 absolute z-50`} hidden={!isOnline}></span> */}
//             <span className={` border-2 border-black absolute -bottom-1 -right-1 w-2 h-2 md:w-3 md:h-3 rounded-full flex ${isOnline ? "bg-green-600" : "hidden"} justify-center items-center`}></span>

//         </div>
//     )
// }

export function useGetOnline(username) {
    const { Websocket, connect, session } = useWebsocket();
    const [result, setResult] = useState(false);

    useEffect(() => {
        if (!connect || username == null)
            return;
        const sub = Websocket.subscribe("/topic/online/" + username, (msg) => {
            const body = JSON.parse(msg.body);
            if (body.status === "online")
                setResult(true);
            else
                setResult(false);
        })

        return () => { sub.unsubscribe() }
    }, [connect, username, session]);
    return result;
}

export default function PlayerImage({ playerdata, size }) {
    const isOnline = useGetOnline(playerdata.username);

    const [image, setImage] = useState(null);

    useEffect(() => {
        if (!playerdata.username)
            return ;
        const image = async () => {
            const imageResponse = await api.get(`/images/${playerdata.username}`,
                {
                    responseType: "blob"
                })
            setImage(URL.createObjectURL(imageResponse?.data));
        }
    

        image();
    }, [playerdata.username])


    return (
        <div className={`relative shrink-0 ${size ? "w-11 h-11 sm:w-13 sm:h-13" : "w-8 h-8 sm:w-10 sm:h-10"}`}>
            <img
                className="w-full h-full rounded-xl object-cover ring-2 ring-gray-700/60 shadow-md bg-gray-950"
                src={image ? image : "https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg"}
                alt={playerdata.username}
                onError={(e) => {
                    e.target.src = "https://previews.123rf.com/images/rms164/rms1641504/rms164150400011/38672644-vector-error-icon.jpg"
                }}
            />
            <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-gray-950 shadow-sm transition-all ${isOnline ? "bg-emerald-500 scale-100" : "hidden"
                    }`}
            />
        </div>
    );
}