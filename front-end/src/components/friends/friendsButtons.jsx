import { isTrue } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance"
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useEffect, useState } from "react";
import { setFriendStatus, useFriendsStore } from "../../store/friendsStore";
import { Flame, Loader2, Swords, Timer, UserCheck, UserMinus, UserPlus, UserX, Zap } from "lucide-react";
import { useNotificationStore } from "../../store/notificationStore";
import { toast } from "sonner";


function addFriend(username, Websocket, connect) {
    if (!connect)
        return;
    Websocket.publish("/app/friends", {
        username: username
    });
    return;
}

export function GetButtons({ username }) {
    const { Websocket, connect, session } = useWebsocket();
    const [result, setResult] = useState("loading");
    const status = useFriendsStore(state => state.status);
    const user = useFriendsStore(state => state.username);
    const [challenge, setChalleng] = useState(false);
    const [selectedType, setSelectedType] = useState(null);

    useEffect(() => {
        let isMounted = true;
        const getStatus = async () => {
            try {

                const res = await api.get("/v1/friends/" + username);
                if (!isMounted)
                    return;

                if (res.data.status === "friends") {
                    setResult("friends");
                    if (res.data?.Type) {
                        setSelectedType(res.data?.Type);
                    }
                }
                else if (res.data.status === "pending") {
                    if (isTrue(res.data.sender))
                        setResult("waite");
                    else
                        setResult("pending");
                    if (res.data?.Type) {
                        setSelectedType(res.data?.Type);
                    }
                }
                else if (res.data.status === "block") {
                    if (isTrue(res.data.sender)) {
                        setResult("blocked");
                    } else {
                        setResult("friends");
                    }
                    if (res.data?.Type) {
                        setSelectedType(res.data?.Type);
                    }
                }
                else {
                    setResult("none");
                    if (res.data?.Type) {
                        setSelectedType(res.data?.Type);
                    }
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
            await api.post("/v1/friends/action", { username: username, action: "remove" });
            setResult("none")
        } catch (e) {
            toast.error(e.message);
        }
    }
    const accept = async () => {
        try {
            await api.post("/v1/friends/action", { username: username, action: "accept" });
            setResult("friends")
        } catch (e) {
            toast.error(e.message);
        }
    }
    const reject = async () => {
        try {
            await api.post("/v1/friends/action", { username: username, action: "reject" })
            setResult("none");
        } catch (e) {
            toast.error(e.message);
        }
    }
    const block = async () => {
        try {

            await api.post("/v1/friends/action", { username: username, action: "block" })
            setFriendStatus(username, "blocked");
            setResult("blocked");
        } catch (e) {
            toast.error(e.message);
        }
    }
    const unblock = async () => {
        try {
            await api.post("/v1/friends/action", { username: username, action: "unblock" })
            setFriendStatus(username, "friends");
            setResult("friends");
        } catch (e) {
            toast.error(e.message);
        }
    }

    if (result === "none") {
        return (
            <div className="flex flex-col items-center gap-3 w-full max-w-md mx-auto">
                <Challenge challenge={challenge} username={username} selectedType={selectedType} setSelectedType={setSelectedType} />
                <div className="flex items-center justify-center gap-2 sm:gap-3 w-full sm:w-auto">
                    <button
                        className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400
                        hover:bg-amber-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-xl shadow-md hover:shadow-amber-400/20
                        transition-all duration-200 h-6 md:h-10 cursor-pointer px-4 md:min-w-[2.5rem] w-6 flex-1 sm:flex-initial"
                        onClick={() => {
                            setChalleng(!challenge);
                        }}
                    >
                        <Swords className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    </button>
                    <button
                        onClick={addFr}
                        className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold 
                        text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-50
                        disabled:pointer-events-none rounded-xl shadow-md hover:shadow-amber-400/20 transition-all
                        duration-200 cursor-pointer h-6 md:h-10 px-4 md:min-w-[2.5rem] flex-1 sm:flex-initial"
                    >
                        <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    </button>
                </div>
            </div>
        );
    } else if (result === "friends") {
        return (
            <div className="flex flex-col items-center gap-3 w-full max-w-md mx-auto">
                <Challenge challenge={challenge} username={username} selectedType={selectedType} setSelectedType={setSelectedType} />
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 w-full">
                    <button className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400
                    hover:bg-amber-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-xl shadow-md hover:shadow-amber-400/20 transition-all duration-200 cursor-pointer flex-1 min-w-[100px] sm:flex-none h-10"
                        onClick={() => {
                            setChalleng(!challenge);
                        }}
                    >
                        <Swords className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                        onClick={remove}
                        className="inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 active:scale-95 border border-slate-700/60 hover:border-slate-600 rounded-xl transition-all duration-200 cursor-pointer shadow-sm flex-1 min-w-[90px] sm:flex-none h-10"
                    >
                        <UserMinus className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                        onClick={block}
                        className="inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 border border-rose-500/20 hover:border-rose-500/40 rounded-xl transition-all duration-200 cursor-pointer shadow-sm flex-1 min-w-[80px] sm:flex-none h-10"
                    >
                        <UserX className="w-4 h-4 text-rose-400 shrink-0" />
                    </button>
                </div>
            </div>
        );
    } else if (result === "pending") {
        return (
            <div className="flex flex-col items-center gap-3 w-full max-w-md mx-auto">
                <Challenge challenge={challenge} username={username} selectedType={selectedType} setSelectedType={setSelectedType} />
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 w-full">
                    <button className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400
                    hover:bg-amber-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-xl shadow-md hover:shadow-amber-400/20 transition-all duration-200 cursor-pointer flex-1 min-w-[90px] sm:flex-none h-10"
                        onClick={() => {
                            setChalleng(!challenge);
                        }}
                    >
                        <Swords className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                        onClick={accept}
                        className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 active:scale-95 rounded-xl shadow-md hover:shadow-emerald-400/20 transition-all duration-200 cursor-pointer flex-1 min-w-[80px] sm:flex-none h-10"
                    >
                        <UserCheck className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                        onClick={reject}
                        className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 border border-slate-700/60 rounded-xl transition-all duration-200 cursor-pointer flex-1 min-w-[80px] sm:flex-none h-10"
                    >
                        <UserMinus className="w-4 h-4 shrink-0" />
                    </button>
                </div>
            </div>
        );
    } else if (result === "waite") {
        return (
            <div className="flex flex-col items-center gap-3 w-full max-w-md mx-auto">
                <Challenge challenge={challenge} username={username} selectedType={selectedType} setSelectedType={setSelectedType} />
                <div className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl max-w-full text-center">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                    <span className="truncate hidden md:block">Friend request sent</span>
                </div>
            </div>
        );
    } else if (result === "blocked") {
        return (
            <div className="flex items-center justify-center w-full max-w-md mx-auto">
                <button
                    onClick={unblock}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-green-400 hover:text-green-300 bg-green-500/10 hover:bg-green-500/20 active:scale-95 border border-green-500/20 hover:border-green-500/40 rounded-xl transition-all duration-200 cursor-pointer shadow-sm h-10"
                >
                    <UserX className="w-4 h-4 text-green-400 shrink-0" />
                </button>
            </div>
        )
    }

    return null;
}


function Challenge({ challenge, username, selectedType, setSelectedType }) {
    const [inMatch, setInMatch] = useState(false);
    const [baseTime, setBaseTime] = useState(0);
    const [autoCancel, setAutoCancel] = useState(false);
    const { Websocket, connect, session } = useWebsocket();
    const cancel = useNotificationStore((state) => state.cancel);

    useEffect(() => {
        if (cancel) {
            setAutoCancel(!autoCancel);
            setInMatch(!inMatch);
            setSelectedType(null);
        }
    }, [cancel])

    useEffect(() => {
        if (!connect || !Websocket || !selectedType) return;

        if (selectedType && !inMatch) {
            setInMatch(true);
        }

        const time = setInterval(() => {
            if (autoCancel) {
                Websocket.publish("/app/notification", {
                    type: "cancel",
                    user: username,
                    gameType: selectedType
                });
                setAutoCancel(!autoCancel);
                setInMatch(!inMatch);
                setSelectedType(null);
            }

        }, 60000)
        return () => { clearInterval(time); }
    }, [inMatch, selectedType, baseTime, connect, Websocket, username, session]);



    if (!challenge) return null;

    const handleSelectMode = (modeType, timeInSeconds) => {
        if (!connect || !Websocket)
            return;
        if (inMatch && selectedType === modeType) {
            setInMatch(false);
            setAutoCancel(false);
            Websocket.publish("/app/notification", {
                type: "cancel",
                user: username,
                gameType: modeType
            });
            setSelectedType(null);
        } else {
            Websocket.publish("/app/notification", {
                type: "match",
                user: username,
                gameType: modeType,
                baseTime: timeInSeconds,
                additionTime: 0
            });
            setSelectedType(modeType);
            setBaseTime(timeInSeconds);
            setInMatch(true);
            setAutoCancel(true);
        }
    };

    const modes = [
        { id: "bullet", label: "Bullet", timeText: "(1|0)", seconds: 60000, icon: Flame, color: "amber" },
        { id: "blitz", label: "Blitz", timeText: "(3|0)", seconds: 180000, icon: Zap, color: "amber" },
        { id: "rapid", label: "Rapid", timeText: "(10|0)", seconds: 600000, icon: Timer, color: "emerald" },
    ];

    return (
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 w-full p-1 max-w-full">
            {modes.map((mode) => {
                const IconComponent = mode.icon;
                const isSearching = inMatch && selectedType === mode.id;

                return (
                    <button
                        key={mode.id}
                        type="button"
                        onClick={() => handleSelectMode(mode.id, mode.seconds)}
                        className={`inline-flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3.5 py-2 text-[11px] xs:text-xs sm:text-sm font-medium rounded-xl border transition-all duration-200 cursor-pointer shadow-sm active:scale-95 w-full ${isSearching
                            ? "bg-amber-400 text-slate-950 border-amber-400 shadow-amber-400/20"
                            : "text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 hover:border-amber-500/40"
                            }`}
                    >
                        {isSearching ? (
                            <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin shrink-0 text-slate-950" />
                        ) : (
                            <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                        )}
                        <span className="truncate lg:block hidden">
                            {mode.label} <span className={isSearching ? "text-slate-800 text-[10px] sm:text-xs" : "text-amber-400/70 text-[10px] sm:text-xs"}>{mode.timeText}</span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}