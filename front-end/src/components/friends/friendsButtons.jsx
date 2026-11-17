import { useNavigate } from "react-router-dom";
import { isTrue } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance"
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useEffect, useState } from "react";
import { setFriendStatus, useFriendsStore } from "../../store/friendsStore";
import { UserMinus, UserX } from "lucide-react";
import { setUserStore } from "../../store/userStore";


function addFriend(username, Websocket, connect) {
    if (!connect)
        return;
    Websocket.publish("/app/friends", {
        username: username
    });
    return;
}

async function removeFriend(username) {
    return await api.post("/v1/friends/action", { username: username, action: "remove" });
}

async function acceptRequest(username) {
    return await api.post("/v1/friends/action", { username: username, action: "accept" });
}

async function rejectRequest(username) {
    return await api.post("/v1/friends/action", { username: username, action: "reject" })
}

async function blockUser(username, action) {
    return await api.post("/v1/friends/action", { username: username, action: action })
}



export function GetButtons({ username }) {
    const { Websocket, connect } = useWebsocket();
    const [result, setResult] = useState("loading");
    const status = useFriendsStore(state => state.status);
    const user = useFriendsStore(state => state.username);

    console.log("^^^^^^^" + status);

    useEffect(() => {
        let isMounted = true;
        const getStatus = async () => {
            try {

                const res = await api.get("/v1/friends/" + username);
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
                else if (res.data.status === "block") {
                    if (isTrue(res.data.sender)) {
                        setResult("blocked");
                    } else {
                        setResult("friends");
                    }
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
    }, [username, status])

    useEffect(() => {
        if (status === "Friends")
            setResult("friends");
        else if (status === "pending") {
            if (username === user) {
                setResult("pending");
            } else
                setResult("waite");
        } else if (status === "NOT") {
            setResult("none");
        }
    }, [status, username])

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
    const block = async () => {
        try {
            blockUser(username, "block");
            setFriendStatus(username, "blocked");
            setResult("blocked");
        } catch (e) {

        }
    }
    const unblock = async () => {
        try {
            blockUser(username, "unblock");
            setFriendStatus(username, "friends");
            setResult("friends");
        } catch (e) {

        }
    }

    if (result === "none") {
        return (
            <button
                onClick={addFr}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-xl shadow-md hover:shadow-amber-400/20 transition-all duration-200 cursor-pointer"
            >
                Add Friend
            </button>
        );
    } else if (result === "friends") {
        return (
            <div className="flex items-center justify-center gap-2.5">
                <button
                    onClick={remove}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 active:scale-95 border border-slate-700/60 hover:border-slate-600 rounded-xl transition-all duration-200 cursor-pointer shadow-sm"
                >
                    <UserMinus className="w-4 h-4 text-slate-400" />
                    <span>Remove</span>
                </button>

                <button
                    onClick={block}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 border border-rose-500/20 hover:border-rose-500/40 rounded-xl transition-all duration-200 cursor-pointer shadow-sm"
                >
                    <UserX className="w-4 h-4 text-rose-400" />
                    <span>Block</span>
                </button>
            </div>
        );
    } else if (result === "pending") {
        return (
            <div className="flex items-center gap-2">
                <button
                    onClick={accept}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 active:scale-95 rounded-xl shadow-md hover:shadow-emerald-400/20 transition-all duration-200 cursor-pointer"
                >
                    Accept
                </button>
                <button
                    onClick={reject}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 border border-slate-700/60 rounded-xl transition-all duration-200 cursor-pointer"
                >
                    Reject
                </button>
            </div>
        );
    } else if (result === "waite") {
        return (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>Friend request sent</span>
            </div>
        );
    } else if (result === "blocked") {
        return (
            <button
                onClick={unblock}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-green-400 hover:text-green-300 bg-green-500/10 hover:bg-green-500/20 active:scale-95 border border-green-500/20 hover:border-green-500/40 rounded-xl transition-all duration-200 cursor-pointer shadow-sm"
            >
                <UserX className="w-4 h-4 text-green-400" />
                <span>UnBlock</span>
            </button>
        )
    }

    return null;
}

// <UserX color="#FFC300" />