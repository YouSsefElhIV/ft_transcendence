import { useEffect, useState, useRef } from "react";
import { setUserStore, useUserStore } from "../../store/userStore";
import PlayerImage from "../PlayerComponents/PlayerImage";
import api from '../AuthComponents/axiosInstance';
import { GetTimeByDayjs, GetTimeForChat } from "../gameComponents/chat";
import { Send, ArrowLeft, LoaderCircle, MessageCircleMore } from "lucide-react";
import Input from "../gameComponents/chat/Input";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { isTrue } from "../../store/gameSettingStore";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function ChatPage() {
    const username = useUserStore(state => state.username === "" ? "admin" : state.username);
    const image = useUserStore(state => state.image);
    const [messages, setMessages] = useState([]); // [{"friends": "client19", message: "hi", isSender: true, time: timestemp}]
    const [freind, setFreind] = useState([]);
    const [isFetch, setIsFetch] = useState(true);
    const [isLast, setIsLast] = useState(false);
    const [id, setId] = useState(0);
    const { Websocket, connect, session } = useWebsocket();
    const [page, setPage] = useState(0);


    useEffect(() => {
        const getInfo = async () => {
            const res = await api.get(`/v1/messages?page=${page}`);
            console.log(res.data);

            if (page === 0)
                setMessages(res.data.data ?? []);
            else {
                setMessages((prev) => [...prev, ...res.data.data]);
            }

            setIsFetch(false);

            if (res.data.data && res.data.data.length > 0) {
                const Firstfriend = {
                    username: res.data.data[0].username,
                    image: res.data.data[0].image,
                    id: res.data.data[0].id
                }
                if (page === 0) {
                    setFreind(Firstfriend);
                    setId(Firstfriend.id);
                }
                setIsLast(isTrue(res.data.isLast));
            }
        }
        try {
            getInfo();
        } catch (e) {
            toast.error(e.message);
        }
    }, [page])

    useEffect(() => {
        if (!connect)
            return;
        const sub = Websocket.subscribe("/private/topic/chat", (msg) => {
            const body = JSON.parse(msg.body);

            setMessages(prevMessages => {
                const existingIndex = prevMessages.findIndex(m => m.id === body.id);

                if (existingIndex !== -1) {
                    const updatedMessages = [...prevMessages];
                    const [movedFriend] = updatedMessages.splice(existingIndex, 1);

                    movedFriend.message = body.message;
                    movedFriend.time = body.time;
                    // movedFriend.username = body.reciever;
                    updatedMessages.unshift(movedFriend);

                    return updatedMessages;
                } else {
                    return [body, ...prevMessages];
                }
            });

        })
        return () => sub.unsubscribe();
    }, [connect, session, Websocket])


    function getFriends(e) {
        // console.log(e.target);

        const { scrollTop, scrollHeight, clientHeight } = e.target;

        console.log("scrollTop => " + scrollTop);
        console.log("scrollHeight => " + scrollHeight);
        console.log("clientHeight => " + clientHeight);

        if (scrollHeight <= scrollTop + clientHeight) {
            console.log("Fetch now!!!!!!!!!!!!!!");
            if (!isFetch && !isLast) {
                setPage(prev => prev + 1);
                setIsFetch(true);
            }
        }

    }


    return (
        <div className="w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col ">
            <div className="h-full w-full bg-gray-950/85 backdrop-blur-md p-2 sm:p-4 lg:p-6 flex flex-col lg:flex-row gap-3 lg:gap-6 overflow-hidden">

                <div className={`w-full lg:w-80 xl:w-96 flex flex-col bg-gray-900/70 border border-gray-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md transition-all ${id ? 'hidden lg:flex' : 'flex'
                    }`}>

                    <div className="p-4 border-b border-gray-800/80 flex flex-col gap-3 shrink-0">
                        <div className="flex items-center justify-between">
                            <h1 className="text-lg font-bold tracking-wide text-white flex items-center gap-2">
                                <span className="text-amber-500">♟</span> Messages
                            </h1>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                                Live
                            </span>
                        </div>

                    </div>

                    <div className="overflow-y-auto flex-1 p-2 space-y-1.5 custom-scrollbar flex gap-2 flex-col scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent"

                        onScroll={getFriends}
                    >
                        {
                            messages.length <= 0 ? (
                                <div className="w-full h-full min-h-[300px] flex flex-col justify-center items-center text-center p-6 rounded-2xl bg-secondary/20 border border-border_color/40 backdrop-blur-sm">
                                    <div className="w-16 h-16 mb-4 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 animate-bounce">
                                        <MessageCircleMore color="#FFC300" />
                                    </div>

                                    <h3 className="text-amber-400 font-semibold text-lg sm:text-xl tracking-wide mb-1">
                                        Congratulations! You're alone.
                                    </h3>
                                    <p className="text-text_secondary text-xs sm:text-sm max-w-xs leading-relaxed font-light">
                                        No friends, no drama — just you and your questionable life choices.
                                    </p>
                                </div>
                            ) :
                                messages.map((value, idx) => {
                                    const isSelected = id === value.id;
                                    return (
                                        <div
                                            key={idx}
                                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer shadow-sm ${isSelected
                                                ? "bg-amber-500/15 border border-amber-500/40"
                                                : "bg-gray-800/40 border border-gray-800 hover:bg-gray-800/80 hover:border-gray-700"
                                                }`}
                                            onClick={() => {
                                                setId(value.id);
                                                const Firstfriend = {
                                                    username: value.username,
                                                    image: value.image,
                                                    id: value.id
                                                }
                                                setFreind(Firstfriend);
                                            }}
                                        >
                                            <div className="relative shrink-0">
                                                <PlayerImage playerdata={value} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className={`font-semibold text-sm truncate ${isSelected ? 'text-amber-400' : 'text-white'}`}>
                                                        {value.username}
                                                    </p>
                                                    <span className="text-[10px] text-gray-500 shrink-0 ml-1">
                                                        <GetTimeByDayjs time={value.time} />
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 truncate mt-0.5">
                                                    {value.message}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })
                        }

                        {
                            isFetch ? <>
                                <div>
                                    <div className="">
                                        <LoaderCircle color="#FFC300" />
                                    </div>
                                    <p>Fetching Your friends ......</p>
                                </div>
                            </> : <>
                            </>
                        }
                        {
                            isLast ? <>
                                <div className="w-full text-bright_golden flex justify-center">
                                    <p>No more friends</p>
                                </div>
                            </> : <>
                            </>
                        }
                    </div>
                </div>

                <div className={`flex-1 flex flex-col h-full bg-gray-900/70 border border-gray-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md transition-all ${!id ? 'hidden lg:flex' : 'flex'
                    }`}>
                    <div className="p-3.5 sm:p-4 border-b border-gray-800/80 flex items-center justify-between bg-gray-950/40 shrink-0">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setId(0)}
                                className="lg:hidden p-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>

                            <PlayerImage playerdata={freind} />
                            <Link to={`/players/${freind.username}`}>
                                <h2 className="font-bold text-sm sm:text-base text-gray-100 flex items-center gap-2">
                                    {freind.username || "Select a player"}
                                </h2>
                                <p className="text-[11px] text-gray-400">Chess Player</p>
                            </Link>
                        </div>
                    </div>
                    {id ? (
                        <PrivetMessages id={id} username={username} key={id} reciever={freind.username} />
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-500">
                            <span className="text-4xl mb-2">♟</span>
                            <p className="text-sm font-medium">Select a conversation to start chatting</p>
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
}


function PrivetMessages({ id, username, reciever }) {

    const [messages, setMessage] = useState([]);
    const { Websocket, connect, session } = useWebsocket();

    const [page, setPage] = useState(0);
    const [isLast, setIsLast] = useState(false);
    const [send, setSend] = useState("");

    const [initialLoading, setInitialLoading] = useState(true);
    const [isFetchingOlder, setIsFetchingOlder] = useState(false);

    const chatEndRef = useRef(null);
    const chatContainerRef = useRef(null);
    const prevScrollHeight = useRef(0);

    useEffect(() => {
        setPage(0);
        setIsLast(false);
        setMessage([]);
        setInitialLoading(true);
    }, [id]);

    useEffect(() => {
        if (id == null || id == undefined) return;

        let isCancelled = false;
        if (page === 0) setInitialLoading(true);
        else setIsFetchingOlder(true);

        const fetchMessages = async () => {
            try {
                const data = await api.get(`/v1/messages/${id}?page=${page}`);
                if (isCancelled) return;
                const fetchedMessages = data.data.messages ?? [];
                const reversedMessages = fetchedMessages.reverse();

                if (page === 0) {
                    setMessage(reversedMessages);
                } else {
                    setMessage(prev => [...reversedMessages, ...prev]);
                }

                setIsLast(isTrue(data.data.isLast));
            } catch (error) {
                toast.error(error.message);
            } finally {
                if (!isCancelled) {
                    if (page === 0) setInitialLoading(false);
                    else setIsFetchingOlder(false);
                }
            }
        };

        fetchMessages();

        let subscription = null;
        if (connect) {
            subscription = Websocket.subscribe("/private/topic/chat", (msg) => {
                try {
                    const body = JSON.parse(msg.body);
                    if (body.roomId === id || body.id === id) {
                        setMessage(prev => {
                            if (prev.some(m => m.time === body.time && m.message === body.message)) {
                                return prev;
                            }
                            return [...prev, body];
                        });
                    }
                } catch (e) {
                    console.error("Failed to parse WebSocket message:", e);
                }
            });
        }

        return () => {
            isCancelled = true;
            if (subscription && typeof subscription.unsubscribe === 'function') {
                subscription.unsubscribe();
            }
        };
    }, [id, connect, page, session]);

    useEffect(() => {
        if (!chatContainerRef.current) return;

        if (page > 0) {
            const newScrollHeight = chatContainerRef.current.scrollHeight;
            chatContainerRef.current.scrollTop = newScrollHeight - prevScrollHeight.current;
        } else if (page === 0 && !initialLoading && chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, page, initialLoading]);
    const handleScroll = (e) => {
        const { scrollTop } = e.target;
        if (scrollTop < 100 && !isLast && !isFetchingOlder) {
            prevScrollHeight.current = e.target.scrollHeight;

            setPage(prev => prev + 1);
            setIsFetchingOlder(true);
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            <div
                ref={chatContainerRef}
                className="flex-1 p-3 sm:p-4 overflow-y-visible space-y-3.5 custom-scrollbar scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent"
                onScroll={handleScroll}
            >
                {initialLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="font-bold text-amber-500 animate-pulse">Loading messages...</p>
                    </div>
                ) : (
                    <>
                        {isFetchingOlder && (
                            <p className="text-center text-xs text-gray-500 py-2 animate-pulse">
                                Loading older messages...
                            </p>
                        )}

                        {
                            messages.length <= 0 ? <>
                                <div className="w-full h-full flex justify-center">
                                    <p className="font-bold text-amber-500 animate-pulse">No messages yet, Say Hello to start this conversation !</p>
                                </div>
                            </> :
                                messages.map((value, key) => {
                                    const isSender = value.sender === username;

                                    return (
                                        <div
                                            className={`flex ${isSender ? "justify-end" : "justify-start"}`}
                                            key={key}
                                        >
                                            <div className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs sm:text-sm shadow-md border transition-all ${isSender
                                                ? "bg-amber-600/20 text-gray-100 border-amber-500/30 rounded-tr-xs"
                                                : "bg-gray-800/90 text-gray-200 border-gray-700/50 rounded-tl-xs"
                                                }`}>
                                                <div className="flex items-center justify-between gap-6 mb-1">
                                                    <p className="font-semibold text-[11px] sm:text-xs text-amber-400">
                                                        {value.sender}
                                                    </p>
                                                    <span className="text-[10px] text-gray-400 block text-right">
                                                        <GetTimeForChat time={value.time} />
                                                    </span>
                                                </div>
                                                <p className="whitespace-pre-wrap break-words leading-relaxed">
                                                    {value.message}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                        }

                        { }
                        <div ref={chatEndRef} />
                    </>
                )}
            </div>

            <form
                className="p-3 border-t border-gray-800/80 bg-gray-950/60 flex items-center gap-2 shrink-0"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!send.trim()) return;

                    const data = {
                        username: reciever,
                        id: id,
                        message: send,
                    };

                    Websocket.publish("/app/chat", data);
                    setSend("");
                }}
            >
                <input
                    type="text"
                    placeholder="Type your message..."
                    value={send}
                    className="flex-1 bg-gray-900/90 border border-gray-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-colors"
                    onChange={(e) => setSend(e.target.value)}
                    maxLength={200}
                />
                <button
                    type="submit"
                    className="px-4 sm:px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 flex items-center gap-1.5 shrink-0"
                >
                    <span className="hidden sm:inline">Send</span>
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
}