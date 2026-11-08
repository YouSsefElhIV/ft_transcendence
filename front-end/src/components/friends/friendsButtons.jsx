import { useNavigate } from "react-router-dom";
import { isTrue } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance"
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useEffect, useState } from "react";


function addFriend(username, Websocket, connect) {
    if (!connect)
        return;
    Websocket.publish("/app/friends", {
        username: username
    });
    return;
}

async function removeFriend(username) {
    return await api.post("/api/v1/friends/action", { username: username, action: "remove" });
}

async function acceptRequest(username) {
    return await api.post("/api/v1/friends/action", { username: username, action: "accept" });
}

async function rejectRequest(username) {
    return await api.post("/api/v1/friends/action", { username: username, action: "reject" })
}




export function GetButtons({ username }) {
    const { Websocket, connect } = useWebsocket();
    const [result, setResult] = useState("loading")

    useEffect(() => {
        let isMounted = true;

        const getStatus = async () => {
            try {

                const res = await api.get("/api/v1/friends/" + username);
                if (!isMounted)
                    return;

                if (res.data.status === "friends") {
                    setResult("friends");
                }
                else if (res.data.status === "pending") {
                    if (isTrue(res.data.sender))
                        setResult("waite");
                    else
                        setResult("pending");
                }
                else {
                    setResult("none");
                }

            } catch (e) {
                if (isMounted)
                    setResult("none");
            }
        }
        getStatus();
        return () => { isMounted = false; }
    }, [username])

    // useEffect(() => {
    //     if (!connect || !Websocket)
    //         return;
    //     const sub = Websocket.subscribe("/private/topic/friend/" + username, (msg) => {
    //         const data = JSON.parse(msg.body);
    //         if (isTrue(data.isFriend)) {
    //             setResult("friends");
    //         } else if (isTrue(data.sendReques)) {
    //             setResult("pending")
    //         }
    //         else if (isTrue(data.isWaiting)) {
    //             setResult("waite")
    //         }
    //         else {
    //             setResult("none");
    //         }
    //     });
    //     return () => { sub.unsubscribe(); }
    // }, [connect, username, Websocket])

    const addFr = () => {
        try {
            addFriend(username, Websocket, connect)
            setResult("waite");
        } catch (e) { }
    }
    const remove = async () => {
        try {
            await removeFriend(username);
            setResult("none")
        } catch (e) { }
    }
    const accept = async () => {
        try {

            await acceptRequest(username)
            setResult("friends")
        } catch (e) { }
    }
    const reject = async () => {
        try {
            rejectRequest(username)
            setResult("none");
        } catch (e) {

        }
    }

    if (result === "none") {
        return <>
            <button onClick={addFr}>
                add friend
            </button>
        </>
    } else if (result === "friends") {
        return <>
            <button onClick={remove}>
                Remove</button>
        </>
    } else if (result === "pending") {
        return <>
            <button onClick={accept}
            >Accept</button>
            <button onClick={reject}>
                Reject
            </button>
        </>
    } else if (result === "waite") {
        return <>
            <p>Waiting ...</p>
        </>
    }
    return <></>
}