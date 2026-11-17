// import { User, Settings, LogOut, Search, Bell, Flag, Sword, UserRoundPlus, UserRoundCheck, UserRoundMinus, UserRoundX, X, Loader2, ChevronRight, MessageSquareText } from "lucide-react";
// import ProfileImage from "../../assets/images/winner.png"
// import { AuthContext } from "../../App";
// import { useWebsocket } from "../../WebSocket/websocketContext";
// import { useContext, useEffect, useState, useRef } from "react";
// import axios from "axios";
// import api from "../AuthComponents/axiosInstance";
// import Input from "../ui-components/Input";
// import { Link } from "react-router-dom";
// import { useNotificationStore } from "../../store/notificationStore";
// import { GetTimeByDayjs } from "../gameComponents/chat";
// import { isTrue } from "../../store/gameSettingStore";
// import { useNavigate } from "react-router-dom";
// import { setUserStore, useUserStore } from "../../store/userStore";


// const ICONS = {
//   match: { Icon: Sword, color: "text-bright_golden" },
//   challenge: { Icon: Sword, color: "text-bright_golden" },
//   friendRequest: { Icon: UserRoundPlus, color: "text-success_text" },
//   addFriend: { Icon: UserRoundCheck, color: "text-success_text" },
//   removeFriend: { Icon: UserRoundMinus, color: "text-error_text" },
//   rejectFriend: { Icon: UserRoundX, color: "text-error_text" },
//   reject: { Icon: X, color: "text-error_text" },
//   message: { Icon: MessageSquareText, color: "text-bright_golden" }
// };

// function GetIcon({ type }) {
//   const { Icon, color } = ICONS[type] ?? { Icon: Bell, color: "text-text_secondary" };
//   return <Icon className={`size-4 flex-none ${color}`} />
// }


// export default function TopRight() {
//   const { Websocket, connect, session } = useWebsocket();
//   const { setAuthenticated, username } = useContext(AuthContext)
//   const [show, setShow] = useState(false)

//   const [search, setSearch] = useState(false);
//   const [users, setUsers] = useState([]);
//   const [value, setValue] = useState("");
//   const [notificaion, setNotification] = useState([]);
//   const notificaionType = useNotificationStore((state) => state.type);
//   const [isEnd, setIsEnd] = useState(false);
//   const [size, setSize] = useState(0);
//   const [showNot, setShowNot] = useState(false);
//   const [statusMsg, setStatusMsg] = useState("");
//   const [sizeNot, setSizeNot] = useState(0);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [notifLoading, setNotifLoading] = useState(false);
//   const unReadNotSize = useNotificationStore(state => state.size);

//   const nav = useNavigate();

//   useEffect(() => {
//     if (!value || value.length < 2) {
//       setUsers([]);
//       return;
//     }
//     // const getUsers = async (s) => {
//     //   const res = await api.post("/search", { query: s });
//     //   console.log(res.data);
//     //   setUsers(res.data);
//     // }
//     // if (value?.length > 3)
//     //   getUsers(value);
//     const t = setTimeout(async () => {
//       // setSearchLoading(true);
//       try {
//         const res = await api.post("/v1/search", { query: value });
//         setUsers(res.data);
//       } catch (e) {
//         setSearchLoading(false)
//         setUsers([]);
//       } finally {
//         setSearchLoading(false)
//       }
//     }, 250);
//     setSearchLoading(false);
//     return () => { clearTimeout(t); }
//   }, [value])

//   useEffect(() => {
//     const login = async () => {
//       console.log("----HOME RESPONSE---")
//       try {
//         const response = await api.get("/v1/user");
//         const data = response?.data;
//         const userData = {
//           username: data?.username,
//           image: data?.image,
//           rapidElo: Math.round(Number(data?.rapid)),
//           blitzElo: Math.round(Number(data?.blitz)),
//           bulletElo: Math.round(Number(data?.bullet)),
//           totalGames: Number(data?.totalGames),
//           online: Number(data?.online)
//         }

//         setUserStore(userData);
//         setUserStore({
//           ...userData,
//           playedGames: data?.playedGames ?? []
//         })

//       } catch (err) {
//         if (axios.isAxiosError(err)) {
//           console.error("Status:", err.response?.status);
//           console.error("Response:", err.response?.data);
//         } else {
//           console.error(err);

//         }
//       }
//     };
//     login();
//   }, [])

//   useEffect(() => {
//     const login = async () => {
//       console.log("----HOME RESPONSE---")
//       try {
//         const response = await api.get("/v1/user");
//         const data = response?.data;
//         const userData = {
//           username: data?.username,
//           image: data?.image,
//           rapidElo: Math.round(Number(data?.rapid)),
//           blitzElo: Math.round(Number(data?.blitz)),
//           bulletElo: Math.round(Number(data?.bullet)),
//           totalGames: Number(data?.totalGames),
//           online: Number(data?.online)
//         }

//         setUserStore(userData);
//         setUserStore({
//           ...userData,
//           playedGames: data?.playedGames ?? []
//         })

//       } catch (err) {
//         if (axios.isAxiosError(err)) {
//           console.error("Status:", err.response?.status);
//           console.error("Response:", err.response?.data);
//         } else {
//           console.error(err);

//         }
//       }
//     };
//     login();
//   }, [])

//   const unReadNot = unReadNotSize;


//   const logout = async () => {
//     try {
//       const response = await api.post("/logout")
//       console.log(response.status)
//       setAuthenticated(false)
//       Websocket.disconnect();

//     } catch (e) {
//       if (axios.isAxiosError()) {
//         console.log("Axios error: " + e)
//       } else {
//         console.log("another: " + e)
//       }
//     }
//   }

//   function getHtmlUsers() {
//     return users?.map((e) => (
//       <Link key={e} className="block px-4 py-2 text-white text-xs lg:text-sm lg:font-normal hover:bg-gray-700/50 hover:text-bright_golden transition-colors truncate" to={`/players/${e}`}>{e}</Link>
//     ))
//   }

//   async function getNotificationFromServer() {

//     if (isEnd)
//       return;
//     let cancelled = false;
//     setNotifLoading(true);
//     try {
//       const res = await api.get(`/v1/notification?size=${size}`);
//       if (cancelled) return;

//       const incoming = res.data.notification ?? [];

//       setNotification((prev) => {
//         const fresh = incoming
//           .filter(
//             (n) =>
//               !prev.some(
//                 (m) => m.time === n.time && m.message === n.message
//               )
//           )
//           .map((e) => ({
//             isRead: e.isRead,
//             message: e.message,
//             time: e.time,
//             type: e.type,
//             sender: e.sender,
//           }));
//         return [...prev, ...fresh];
//       });
//       const isLast = res.data.isLast;

//       if (isLast) {
//         setIsEnd(true);
//         setStatusMsg("");
//       }
//     } catch (e) {
//       console.log(e)
//     } finally {
//       if (!cancelled) setNotifLoading(false);
//     }
//   }


//   function getNotification() {
//     return notificaion.map((e, i) => {
//       return (
//         <button
//           key={`${e.time}-${i}`}
//           onClick={() => {
//             setShowNot(false);
//             nav(`/players/${e.sender}`);
//           }}
//           className={`w-full flex gap-3 px-4 py-3 text-left transition-colors
//                   hover:bg-secondary/60 border-b border-border_color/50
//                   ${!isTrue(e.isRead) ? "bg-secondary/30" : ""}`}
//         >
//           <div className="size-8 rounded-full flex items-center justify-center flex-none
//                   bg-secondary mt-0.5">
//             <GetIcon type={e.type} />
//           </div>

//           <div className="flex-1 min-w-0">
//             <p className="text-sm text-text_primary truncate">
//               <span className="font-semibold">{e.sender}</span>
//               {" "}
//               <span className="text-text_secondary">{e.message}</span>
//             </p>
//             <p className="text-xs text-text_secondary/80 mt-0.5">
//               <GetTimeByDayjs time={e.time} />
//             </p>
//           </div>

//           {!isTrue(e.isRead) && (
//             <span className="size-2 rounded-full bg-bright_golden mt-2 flex-none" />
//           )}
//         </button>
//       )
//     })
//   }

//   return (
//     <>
//       <div className="lg:m-5 m-1 gap-2 flex items-center relative">
//         {/* <Search color='#F5F5F5' className={`w-[10px] md:w-[20px] xl:w-[50px] h-[35px] `} strokeWidth={1} onClick={() => setSearch(true)} onMouseEnter={() => setSearch(true)}/> */}
//         <div className={`flex items-center rounded-lg transition-all duration-300 ease-in-out overflow-hidden ${search ? "bg-secondary border border-border_color w-32 md:w-44" :
//           "w-8 md:w-10 justify-center cursor-pointer hover:bg-secondary/60"} h-6 md:h-fit`}
//         >
//           <Search className={`${search ? "size-2" : "size-4"} md:size-5 text-text_primary flex-none m-1.5 md:m-2 cursor-pointer`} strokeWidth={1}
//             aria-label="Search users" onClick={() => setSearch(prev => !prev)} />
//           {search && (<input
//             type="text"
//             value={value}
//             onChange={(e) => setValue(e.target.value.trim())}
//             placeholder="Search users…"
//             className="flex-1 bg-transparent md:text-sm text-text_primary placeholder:text-text_secondary
//                 focus:outline-none text-[9px] md:font-normal"
//             aria-label="Search users"
//             // role="combobox"
//             // aria-expanded={search}
//             aria-controls="search-results"
//           />)}
//         </div>
//         {
//           search && (
//             <>
//               {/* <div className="inset-0 fixed" onClick={() => setSearch(false)}/> w-64*/}
//               <div role="listbox" className={`absolute top-full mt-1 left-0 w-42 md:w-56 max-h-72 overflow-y-auto
//               rounded-lg border border-border_color bg-primary shadow-xl shadow-black/40
//               z-50 scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent`}>
//                 {searchLoading && (
//                   <div className="flex items-center gap-2 px-2 py-1 md:px-3 md:py-2.5 text-text_secondary">
//                     <Loader2 className="size-4 animate-spin text-bright_golden" />
//                     Searching…
//                   </div>
//                 )}
//                 {!searchLoading && (!value || value.length < 2) && (
//                   <div className="px-2 py-1 md:px-3 md:py-2.5 md:text-sm text-text_secondary text-[12px]">
//                     Type at least 2 characters
//                   </div>
//                 )}

//                 {!searchLoading &&
//                   value.length >= 2 &&
//                   users.length === 0 && (
//                     <div className="px-2 py-1 max-w-52 md:px-3 md:py-2.5 md:text-sm text-text_secondary text-[12px]">
//                       No users found for “{value}”
//                     </div>
//                   )}

//                 {!searchLoading && users.length > 0 &&
//                   users.map((username) => (
//                     <Link
//                       key={username}
//                       role="option"
//                       className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm
//                     text-text_primary transition-colors bg-secondary hover:bg-gray-700/50 hover:text-bright_golden truncate }`}
//                       to={`/players/${username}`}
//                     >
//                       <span className="truncate">{username}</span>
//                       <ChevronRight className="size-4 text-text_secondary flex-none" />
//                     </Link>
//                   ))}
//                 {/* <div className="max-h-64 overflow-y-auto scrollbar-none w-full">
//                   {getHtmlUsers()}
//                 </div> */}
//               </div>
//             </>
//           )
//         }

//         <div className=" relative ">
//           {/* <div className="relative flex"> */}
//           {/* <Bell color='#F5F5F5' className='w-[10px] md:w-[20px] xl:w-[30px] h-[35px] cursor-pointer' strokeWidth={1} onClick={() => { setSearch(false); setShowNot((prev) => !prev) }} />
//             {unReadNot > 0 && (<span className="text-sm absolute bg-bright_golden rounded-full right-0">{unReadNot}</span>)} */}

//           {/* </div> */}
//           <button
//             className="relative flex items-center justify-center size-8 md:size-10 rounded-lg
//             hover:bg-primary/30 transition-colors"
//             onClick={() => {
//               setShowNot((p) => !p)
//               getNotificationFromServer();
//             }}
//             aria-label={`Notifications (${unReadNot} unread)`}
//           >
//             <Bell
//               className="size-4 md:size-5 text-text_primary"
//               strokeWidth={1.75}
//             />
//             {unReadNot > 0 && (
//               <span
//                 className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full
//                 bg-bright_golden text-primary text-[10px] font-bold flex items-center justify-center
//                 ring-2 ring-primary"
//               >
//                 {unReadNot > 99 ? "99+" : unReadNot}
//               </span>
//             )}
//           </button>
//           {
//             showNot && (<>
//               <div
//                 className="fixed inset-0 z-50"
//                 onClick={() => { setShowNot(false); }}
//               />
//               {/* className="bg-secondary/50 border-b border-border_color/50 border shadow-2xl rounded-xl p-1.5 flex flex-col gap-1 text-xs sm:text-sm text-gray-200 z-50 backdrop-blur-lg animate-in fade-in zoom-in-95 duration-100" */}
//               <div className={`absolute -right-10 md:right-0 top-full mt-1 w-[min(360px,calc(100vw-2rem))]
//               max-h-[420px] overflow-y-auto rounded-lg border border-border_color
//               bg-primary/90 shadow-xl shadow-black/50 z-50
//               scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent`}
//                 onScroll={(e) => {
//                   const { scrollHeight, scrollTop, clientHeight } = e.target;
//                   if (scrollHeight - scrollTop <= clientHeight + 1) {
//                     if (!isEnd) {
//                       setStatusMsg("Loading...");
//                       if (!notifLoading) {
//                         setNotifLoading(true)
//                         setSize((prev) => prev + 1);
//                       }

//                     } else {
//                       setStatusMsg("No more notifications");
//                     }
//                   }
//                 }}>
//                 <div className="sticky top-0 flex items-center justify-between px-4 py-2
//                     bg-primary border-b border-border_color z-10">
//                   <h3 className="text-sm font-semibold text-text_primary">
//                     Notifications
//                   </h3>
//                   {unReadNot > 0 && (
//                     <span className="text-xs text-text_secondary">
//                       {unReadNot} unread
//                     </span>
//                   )}
//                 </div>
//                 {notificaion?.length === 0 && (
//                   <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
//                     <Bell className="size-8 text-text_secondary/50 mb-2" />
//                     <p className="text-sm text-text_secondary">
//                       You're all caught up
//                     </p>
//                   </div>
//                 )}
//                 {getNotification()}
//                 {statusMsg && (
//                   // <p className="text-center text-sm text-gray-400 p-2">{statusMsg}</p>
//                   <div className="flex items-center justify-center gap-2 px-4 py-3
//                 text-sm text-text_secondary">
//                     {statusMsg === "No more notifications" ? statusMsg : <>
//                       <Loader2 className="size-4 animate-spin text-bright_golden" />
//                       {statusMsg}
//                     </>
//                     }
//                   </div>
//                 )}
//               </div>
//             </>)
//           }
//         </div>

//         <UserMenu ProfileImage={ProfileImage} logout={logout} />
//       </div>
//     </>
//   )
// }



// export function UserMenu({ ProfileImage, logout }) {
//   const [show, setShow] = useState(false);
//   const menuRef = useRef(null);
//   const { username } = useContext(AuthContext)
//   const nav = useNavigate()

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (menuRef.current && !menuRef.current.contains(event.target)) {
//         setShow(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleKeyDown = (e) => {
//     if (e.key === "Escape") setShow(false);
//   };

//   return (
//     <div className="relative" ref={menuRef} onKeyDown={handleKeyDown}>
//       <button
//         type="button"
//         onClick={() => setShow((prev) => !prev)}
//         aria-expanded={show}
//         aria-haspopup="true"
//         aria-label="User menu"
//         className="flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-transform active:scale-95"
//       >
//         <img
//           className="w-8 h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 rounded-full object-cover ring-2 ring-gray-700 hover:ring-amber-500 transition-all shadow-md"
//           src={ProfileImage}
//           alt="User Profile"
//         />
//       </button>

//       {show && (
//         <div
//           className="absolute right-0 top-full mt-2 w-48 bg-secondary/50 border-b border-border_color/50 border shadow-2xl rounded-xl p-1.5 flex flex-col gap-1 text-xs sm:text-sm text-gray-200 z-50 backdrop-blur-lg animate-in fade-in zoom-in-95 duration-100"
//         >
//           <button
//             className="w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-gray-800 hover:text-amber-400 transition-colors flex items-center gap-2.5 group"
//             onClick={() => {
//               nav(`/players/${username}`)
//               setShow(false);
//             }}
//           >
//             <User className="w-4 h-4 text-gray-400 group-hover:text-amber-400 transition-colors" />
//             <span>Profile</span>
//           </button>

//           <Link
//             className="w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-gray-800 hover:text-amber-400 transition-colors flex items-center gap-2.5 group"
//             onClick={() => {
//               setShow(false);
//             }}
//             to={"/settings"}
//           >
//             <Settings className="w-4 h-4 text-gray-400 group-hover:text-amber-400 transition-colors" />
//             <span>Settings</span>
//           </Link>

//           <div className="h-px bg-gray-800 my-0.5" />

//           <button
//             className="w-full text-left px-3 py-2 rounded-lg font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors flex items-center gap-2.5"
//             onClick={() => {
//               logout();
//               setShow(false);
//             }}
//           >
//             <LogOut className="w-4 h-4 text-rose-400" />
//             <span>Logout</span>
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }


import { User, Settings, LogOut, Search, Bell, Sword, UserRoundPlus,
         UserRoundCheck, UserRoundMinus, UserRoundX, X, Loader2,
         ChevronRight, MessageSquareText } from "lucide-react";
import ProfileImage from "../../assets/images/winner.png";
import { AuthContext } from "../../App";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import api from "../AuthComponents/axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import { useNotificationStore } from "../../store/notificationStore";
import { GetTimeByDayjs } from "../gameComponents/chat";
import { isTrue } from "../../store/gameSettingStore";
import { setUserStore } from "../../store/userStore";

const ICONS = {
  match:         { Icon: Sword,            color: "text-bright_golden" },
  challenge:     { Icon: Sword,            color: "text-bright_golden" },
  friendRequest: { Icon: UserRoundPlus,    color: "text-success_text" },
  addFriend:     { Icon: UserRoundCheck,   color: "text-success_text" },
  removeFriend:  { Icon: UserRoundMinus,   color: "text-error_text" },
  rejectFriend:  { Icon: UserRoundX,       color: "text-error_text" },
  reject:        { Icon: X,                color: "text-error_text" },
  message:       { Icon: MessageSquareText, color: "text-bright_golden" },
};

function GetIcon({ type }) {
  const { Icon, color } = ICONS[type] ?? { Icon: Bell, color: "text-text_secondary" };
  return <Icon className={`size-4 flex-none ${color}`} />;
}

export default function TopRight() {
  const { Websocket } = useWebsocket();
  const { setAuthenticated, username } = useContext(AuthContext);

  const [search, setSearch]               = useState(false);
  const [users, setUsers]                 = useState([]);
  const [value, setValue]                 = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  const [notificaion, setNotification]    = useState([]);
  const notificaionType                   = useNotificationStore((s) => s.type);
  const [isEnd, setIsEnd]                 = useState(false);
  const [size, setSize]                   = useState(0);
  const [refresh, setRefresh]             = useState(0);
  const [showNot, setShowNot]             = useState(false);
  const [statusMsg, setStatusMsg]         = useState("");
  const [notifLoading, setNotifLoading]   = useState(false);
  const prevTypeRef                       = useRef(notificaionType);

  const nav = useNavigate();

  /* ---------------- Search (unchanged) ---------------- */
  useEffect(() => {
    if (!value || value.length < 2) {
      setUsers([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await api.post("/v1/search", { query: value });
        setUsers(res.data);
      } catch {
        setUsers([]);
      } finally {
        setSearchLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [value]);

  /* ---------- User info (single effect now) ---------- */
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/v1/user");
        setUserStore({
          username:  data?.username,
          image:     data?.image,
          rapidElo:  Math.round(Number(data?.rapid)),
          blitzElo:  Math.round(Number(data?.blitz)),
          bulletElo: Math.round(Number(data?.bullet)),
          totalGames: Number(data?.totalGames),
          online:     Number(data?.online),
          playedGames: data?.playedGames ?? [],
        });
      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error("Status:", err.response?.status);
          console.error("Response:", err.response?.data);
        } else {
          console.error(err);
        }
      }
    })();
  }, []);

  /* ---------- Reset pagination when a new notification arrives ---------- */
  useEffect(() => {
    if (prevTypeRef.current !== notificaionType) {
      prevTypeRef.current = notificaionType;
      setSize(0);
      setIsEnd(false);
      setStatusMsg("");
      setRefresh((r) => r + 1);
    }
  }, [notificaionType]);

  /* ---------- Load current page ---------- */
  useEffect(() => {
    if (isEnd) return;

    setNotifLoading(true);
    let cancelled = false;

    (async () => {
      try {
        const res = await api.get(`/v1/notification?size=${size}`);
        if (cancelled) return;

        const incoming = res.data.notification ?? [];

        setNotification((prev) => {
          const fresh = incoming
            .filter(
              (n) => !prev.some((m) => m.time === n.time && m.message === n.message)
            )
            .map((e) => ({
              isRead:  e.isRead,
              message: e.message,
              time:    e.time,
              type:    e.type,
              sender:  e.sender,
            }));
          return [...prev, ...fresh];
        });

        if (res.data.isLast) setIsEnd(true);
        setStatusMsg("");
      } catch (e) {
        console.error("notification fetch failed:", e);
        setStatusMsg("");
      } finally {
        if (!cancelled) setNotifLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [size, refresh]);

  /* ---------- Derived unread count (fix: don't read from store) ---------- */
  const unReadNot = notificaion.reduce(
    (n, x) => (!isTrue(x.isRead) ? n + 1 : n),
    0
  );

  /* ---------- Bell handler ---------- */
  const toggleBell = () => {
    const willShow = !showNot;
    setShowNot(willShow);
    if (!willShow) return;

    // Optimistic local mark-as-read (backend also marks them read on the next fetch).
    setNotification((prev) => prev.map((n) => ({ ...n, isRead: true })));

    // Force a fresh page-0 fetch.
    setSize(0);
    setIsEnd(false);
    setStatusMsg("");
    setRefresh((r) => r + 1);
  };

  /* ---------- Infinite scroll ---------- */
  const onNotifScroll = (e) => {
    const { scrollHeight, scrollTop, clientHeight } = e.target;
    if (scrollHeight - scrollTop > clientHeight + 1) return;

    if (isEnd) {
      setStatusMsg("No more notifications");
      return;
    }
    if (!notifLoading) {
      setStatusMsg("Loading...");
      setSize((prev) => prev + 1);
    }
  };

  const logout = async () => {
    try {
      await api.post("/logout");
      setAuthenticated(false);
      Websocket.disconnect();
    } catch (e) {
      console.log("logout failed:", e);
    }
  };

  /* ---------- Pure renderer (no setState, no async) ---------- */
  const renderNotifications = () =>
    notificaion.map((e, i) => (
      <button
        key={`${e.time}-${i}`}
        onClick={() => {
          setShowNot(false);
          nav(`/players/${e.sender}`);
        }}
        className={`w-full flex gap-3 px-4 py-3 text-left transition-colors
          hover:bg-secondary/60 border-b border-border_color/50
          ${!isTrue(e.isRead) ? "bg-secondary/30" : ""}`}
      >
        <div className="size-8 rounded-full flex items-center justify-center flex-none bg-secondary mt-0.5">
          <GetIcon type={e.type} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text_primary truncate">
            <span className="font-semibold">{e.sender}</span>{" "}
            <span className="text-text_secondary">{e.message}</span>
          </p>
          <p className="text-xs text-text_secondary/80 mt-0.5">
            <GetTimeByDayjs time={e.time} />
          </p>
        </div>
        {!isTrue(e.isRead) && (
          <span className="size-2 rounded-full bg-bright_golden mt-2 flex-none" />
        )}
      </button>
    ));

  return (
    <div className="lg:m-5 m-1 gap-2 flex items-center relative">
      {/* ---------------- Search ---------------- */}
      <div
        className={`flex items-center rounded-lg transition-all duration-300 ease-in-out overflow-hidden
          ${search
            ? "bg-secondary border border-border_color w-32 md:w-44"
            : "w-8 md:w-10 justify-center cursor-pointer hover:bg-secondary/60"
          } h-6 md:h-fit`}
      >
        <Search
          className={`${search ? "size-2" : "size-4"} md:size-5 text-text_primary flex-none m-1.5 md:m-2 cursor-pointer`}
          strokeWidth={1}
          aria-label="Search users"
          onClick={() => setSearch((p) => !p)}
        />
        {search && (
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value.trim())}
            placeholder="Search users…"
            className="flex-1 bg-transparent md:text-sm text-text_primary placeholder:text-text_secondary focus:outline-none text-[9px] md:font-normal"
            aria-label="Search users"
            aria-controls="search-results"
          />
        )}
      </div>

      {search && (
        <div
          role="listbox"
          className="absolute top-full mt-1 left-0 w-42 md:w-56 max-h-72 overflow-y-auto
            rounded-lg border border-border_color bg-primary shadow-xl shadow-black/40
            z-50 scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent"
        >
          {searchLoading && (
            <div className="flex items-center gap-2 px-2 py-1 md:px-3 md:py-2.5 text-text_secondary">
              <Loader2 className="size-4 animate-spin text-bright_golden" />
              Searching…
            </div>
          )}
          {!searchLoading && (!value || value.length < 2) && (
            <div className="px-2 py-1 md:px-3 md:py-2.5 md:text-sm text-text_secondary text-[12px]">
              Type at least 2 characters
            </div>
          )}
          {!searchLoading && value.length >= 2 && users.length === 0 && (
            <div className="px-2 py-1 max-w-52 md:px-3 md:py-2.5 md:text-sm text-text_secondary text-[12px]">
              No users found for “{value}”
            </div>
          )}
          {!searchLoading &&
            users.length > 0 &&
            users.map((u) => (
              <Link
                key={u}
                role="option"
                to={`/players/${u}`}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm
                  text-text_primary transition-colors bg-secondary hover:bg-gray-700/50 hover:text-bright_golden truncate"
              >
                <span className="truncate">{u}</span>
                <ChevronRight className="size-4 text-text_secondary flex-none" />
              </Link>
            ))}
        </div>
      )}

      {/* ---------------- Bell + Dropdown ---------------- */}
      <div className="relative">
        <button
          className="relative flex items-center justify-center size-8 md:size-10 rounded-lg
            hover:bg-primary/30 transition-colors"
          onClick={toggleBell}
          aria-label={`Notifications (${unReadNot} unread)`}
        >
          <Bell className="size-4 md:size-5 text-text_primary" strokeWidth={1.75} />
          {unReadNot > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full
                bg-bright_golden text-primary text-[10px] font-bold flex items-center justify-center
                ring-2 ring-primary"
            >
              {unReadNot > 99 ? "99+" : unReadNot}
            </span>
          )}
        </button>

        {showNot && (
          <>
            <div className="fixed inset-0 z-50" onClick={() => setShowNot(false)} />
            <div
              className="absolute -right-10 md:right-0 top-full mt-1
                w-[min(360px,calc(100vw-2rem))] max-h-[420px] overflow-y-auto
                rounded-lg border border-border_color bg-primary/90 shadow-xl shadow-black/50
                z-50 scrollbar-thin scrollbar-thumb-golden scrollbar-track-transparent"
              onScroll={onNotifScroll}
            >
              <div className="sticky top-0 flex items-center justify-between px-4 py-2
                bg-primary border-b border-border_color z-10">
                <h3 className="text-sm font-semibold text-text_primary">Notifications</h3>
                {unReadNot > 0 && (
                  <span className="text-xs text-text_secondary">{unReadNot} unread</span>
                )}
              </div>

              {notificaion.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <Bell className="size-8 text-text_secondary/50 mb-2" />
                  <p className="text-sm text-text_secondary">You're all caught up</p>
                </div>
              )}

              {renderNotifications()}

              {statusMsg && (
                <div className="flex items-center justify-center gap-2 px-4 py-3 text-sm text-text_secondary">
                  {statusMsg === "No more notifications" ? (
                    statusMsg
                  ) : (
                    <>
                      <Loader2 className="size-4 animate-spin text-bright_golden" />
                      {statusMsg}
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <UserMenu ProfileImage={ProfileImage} logout={logout} />
    </div>
  );
}

/* ---------------- User menu unchanged ---------------- */
export function UserMenu({ ProfileImage, logout }) {
  const [show, setShow] = useState(false);
  const menuRef = useRef(null);
  const { username } = useContext(AuthContext);
  const nav = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShow(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") setShow(false);
  };

  return (
    <div className="relative" ref={menuRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        aria-expanded={show}
        aria-haspopup="true"
        aria-label="User menu"
        className="flex items-center justify-center rounded-full focus:outline-none focus:ring-2
          focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-transform active:scale-95"
      >
        <img
          className="w-8 h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 rounded-full object-cover
            ring-2 ring-gray-700 hover:ring-amber-500 transition-all shadow-md"
          src={ProfileImage}
          alt="User Profile"
        />
      </button>

      {show && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-secondary/50
          border-b border-border_color/50 border shadow-2xl rounded-xl p-1.5
          flex flex-col gap-1 text-xs sm:text-sm text-gray-200 z-50 backdrop-blur-lg">
          <button
            className="w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-gray-800
              hover:text-amber-400 transition-colors flex items-center gap-2.5 group"
            onClick={() => {
              nav(`/players/${username}`);
              setShow(false);
            }}
          >
            <User className="w-4 h-4 text-gray-400 group-hover:text-amber-400 transition-colors" />
            <span>Profile</span>
          </button>

          <Link
            className="w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-gray-800
              hover:text-amber-400 transition-colors flex items-center gap-2.5 group"
            onClick={() => setShow(false)}
            to="/settings"
          >
            <Settings className="w-4 h-4 text-gray-400 group-hover:text-amber-400 transition-colors" />
            <span>Settings</span>
          </Link>

          <div className="h-px bg-gray-800 my-0.5" />

          <button
            className="w-full text-left px-3 py-2 rounded-lg font-semibold text-rose-400
              hover:bg-rose-500/10 hover:text-rose-300 transition-colors flex items-center gap-2.5"
            onClick={() => {
              logout();
              setShow(false);
            }}
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}