import { useEffect, useState, useRef } from "react";
import { setUserStore, useUserStore } from "../../store/userStore";
import PlayerImage from "../PlayerComponents/PlayerImage";
import api from '../AuthComponents/axiosInstance';
import { GetTimeByDayjs, GetTimeForChat } from "../gameComponents/chat";
import { Send, ArrowLeft } from "lucide-react";
import Input from "../gameComponents/chat/Input";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { isTrue } from "../../store/gameSettingStore";

export default function ChatPage() {
    const username = useUserStore(state => state.username === "" ? "admin" : state.username);
    const image = useUserStore(state => state.image);
    const [messages, setMessages] = useState([]); // [{"friends": "client19", message: "hi", isSender: true, time: timestemp}]
    const [freind, setFreind] = useState([]);
    const [prevMessage, setPrevMessage] = useState([]);
    const [isLast, setIsLast] = useState(false);
    const [id, setId] = useState(0);
    const { Websocket, connect } = useWebsocket();

    const lastMessage = "Hi";

    useEffect(() => {
        const getInfo = async () => {
            const res = await api.get("/api/v1/messages?page=0");
            console.log(res.data);
            setMessages(res.data.data ?? []);
            if (res.data.data && res.data.data.length > 0) {
                const Firstfriend = {
                    username: res.data.data[0].username,
                    image: res.data.data[0].image,
                    id: res.data.data[0].id
                }
                setFreind(Firstfriend);
                setId(Firstfriend.id);
            }
        }
        getInfo()

    }, [])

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
    }, [connect])


    return (
        <div className="h-screen w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col overflow-hidden">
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

                        {/* <div className="relative">
                            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search players..."
                                className="w-full bg-gray-950/60 border border-gray-800 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-colors"
                            />
                        </div> */}
                    </div>

                    <div className="overflow-y-auto flex-1 p-2 space-y-1.5 custom-scrollbar flex gap-2 flex-col">
                        {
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
                            <div>
                                <h2 className="font-bold text-sm sm:text-base text-gray-100 flex items-center gap-2">
                                    {freind.username || "Select a player"}
                                </h2>
                                <p className="text-[11px] text-gray-400">Chess Player</p>
                            </div>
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
    const { Websocket, connect } = useWebsocket();
    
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
                const data = await api.get(`/api/v1/messages/${id}?page=${page}`);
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
                console.error("Failed to fetch messages:", error);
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
    }, [id, connect, page]);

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
                className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3.5 custom-scrollbar"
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
                        
                        {messages.map((value, key) => {
                            const isSender = value.sender === username; 
                            
                            return (
                                <div 
                                    className={`flex ${isSender ? "justify-end" : "justify-start"}`} 
                                    key={key}
                                >
                                    <div className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs sm:text-sm shadow-md border transition-all ${
                                        isSender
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
                        })}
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