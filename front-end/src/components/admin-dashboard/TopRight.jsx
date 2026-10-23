import { Search, Bell, Flag } from "lucide-react";
import ProfileImage from "../../assets/images/winner.png"
import { AuthContext } from "../../App";
import { useWebsocket } from "../../WebSocket/websocketContext";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import api from "../AuthComponents/axiosInstance";
import Input from "../ui-components/Input";
import { Link } from "react-router-dom";
import { useNotificationStore } from "../../store/notificationStore";
import { GetTimeByDayjs } from "../gameComponents/chat";
import { isTrue } from "../../store/gameSettingStore";


export default function TopRight() {
  const { Websocket, connect } = useWebsocket();
  const { setAuthenticated } = useContext(AuthContext)
  const [show, setShow] = useState(false)

  const [search, setSearch] = useState(false);
  const [users, setUsers] = useState([]);
  const [value, setValue] = useState(null);
  const [notificaion, setNotification] = useState([]);
  const notificaionType = useNotificationStore((state) => state.type);
  const [isEnd, setIsEnd] = useState(false);
  const [size, setSize] = useState(0);
  const [showNot, setShowNot] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [sizeNot, setSizeNot] = useState(0);

  useEffect(() => {
    if (!value || value.length < 2) {
      setUsers([]);
      return;
    }
    // const getUsers = async (s) => {
    //   const res = await api.post("/api/search", { query: s });
    //   console.log(res.data);
    //   setUsers(res.data);
    // }
    // if (value?.length > 3)
    //   getUsers(value);
    const t = setTimeout(async () => {
      try {
        const res = await api.post("/api/search", {query: value});
        setUsers(res.data);
      } catch {
        setUsers([]);
      }
    }, 250);
    return () => {clearTimeout(t);}
  }, [value])

  useEffect(() => {
    if (isEnd)
      return ;
    const getNotification = async () => {
      // WakeLockSentinel()
      // const start = Date.now();
      // while (Date.now() - start < 1000) { }
      const res = await api.get("/api/notification?size=" + size);
      console.log(res.data);
      const notiArray = res.data.notification;
      const isLast = res.data.isLast;
      const fresh = (res.data.notification ?? []).filter(
            (n) => !notificaion.some((m) => m.time === n.time && m.message === n.message)
        );
      const all = notiArray?.map((e) => {
        const res = {
          isRead: e.isRead,
          message: e.message,
          time: e.time,
          type: e.type,
          sender: e.sender
        }
        return res
      })

      setNotification((prev) => [...prev, ...fresh]);
      // console.log(all);
      const id = setTimeout(getNotification, 300);
      if (isLast) {
        setIsEnd(true);
        setStatusMsg("No notifications yet");
      }
      return () => {
        clearTimeout(id);
      }

    }
  }, [notificaionType, isEnd, size])

  const unReadNot = notificaion.filter((n) => !isTrue(n.isRead)).length;


  const logout = async () => {
    try {
      const response = await api.post("/logout")
      console.log(response.status)
      setAuthenticated(false)
      Websocket.disconnect();

    } catch (e) {
      if (axios.isAxiosError()) {
        console.log("Axios error: " + e)
      } else {
        console.log("another: " + e)
      }
    }
  }

  function getHtmlUsers() {
    return users?.map((e) => (
      <Link key={e} className="block px-4 py-2 text-white text-xs lg:text-sm lg:font-normal hover:bg-gray-700/50 hover:text-bright_golden transition-colors truncate" to={`/user/${e}`}>{e}</Link>
    ))
  }


  console.log(notificaion);

  function getNotification() {
    return notificaion.map((e, i) => {
      return (
        <div key={i} className=" relative w-full h-fit p-1 hover:bg-gray-700/50 hover:text-bright_golden transition-colors truncate">
          <Link to={"/user/" + e.sender}>
            <div className="flex p-1">
              <h3 className="font-bold text-sm">{e.type}.</h3>
              {/* <p className="text-sm">{GetTimeByDayjs(e.time)}</p>
             */}
              <p className=" text-sm font-chess text-[11px]"><GetTimeByDayjs time={e.time} /></p>
            </div>
            <p className="p-1 text-sm">{e.message}</p>
            {
              isTrue(e.isRead) ? <></> :
                <span className="m-2 rounded-full bg-bright_golden size-3 absolute end-0 top-0"></span>
            }
          </Link>

        </div>
      )
    })
  }

  return (
    <>
      <div className="lg:m-5 m-1 gap-2 flex items-center relative">
        {/* <Search color='#F5F5F5' className={`w-[10px] md:w-[20px] xl:w-[50px] h-[35px] `} strokeWidth={1} onClick={() => setSearch(true)} onMouseEnter={() => setSearch(true)}/> */}
        <div className={`flex gap-2 lg:gap-0 lg:p-2 pl-2 ${search ? "bg-text_secondary" : ""} w-fit rounded-lg transition-all duration-300 ease-in-out overflow-hidden ${search ? 'lg:w-60' : 'w-5'}`} >
          <Search color={` ${search ? "#10182B" : "#F5F5F5"}`} className='w-[10px] md:w-[20px] xl:w-[50px]  cursor-pointer' strokeWidth={1} onClick={() => setSearch(prev => !prev)} />
          <input className={` w-full transition-all ${search ? '' : 'hidden'} duration-300 ease-in-out rounded-lg focus:border-bright_golden focus:outline-none outline-none bg-text_secondary placeholder:text-slate-600
          font-sans text-xs lg:text-base lg:font-normal`} placeholder="search for users" value={value} onChange={(e) => {
              setValue(e.target.value)
              setUsers()
            }}></input>
        </div>
        {
          search && (
            <>
              {/* <div className="inset-0 fixed" onClick={() => setSearch(false)}/> */}
              <div className={` border border-border_color bg-secondary  absolute top-7 lg:top-11  grid rounded-lg lg:overflow-clip max-h-64 overflow-scroll ${search && users?.length > 0 ? "grid" : 'hidden'} w-60`}>
                <div className="max-h-64 overflow-y-auto scrollbar-none w-full">
                  {getHtmlUsers()}
                </div>
              </div>
            </>
          )
        }

        <div>
          <div className="relative flex">
            <Bell color='#F5F5F5' className='w-[10px] md:w-[20px] xl:w-[30px] h-[35px] cursor-pointer' strokeWidth={1} onClick={() => { setSearch(false); setShowNot((prev) => !prev) }} />
            {unReadNot > 0 && (<span className="text-sm absolute bg-bright_golden rounded-full right-0">{unReadNot}</span>)}

          </div>
          {
            showNot && (<>
              <div
                className="fixed inset-0"
                onClick={() => {setShowNot(false);}}
              />
              <div className={`text-white border border-border_color bg-secondary max-h-64 overflow-y-auto scrollbar-none absolute right-12 w-fit  min-w-72 p-1 ${showNot ? 'grid' : 'hidden'}`}
                onScroll={(e) => {
                  const { scrollHeight, scrollTop, clientHeight } = e.target;
                  if (scrollHeight - scrollTop <= clientHeight + 1) {
                    if (!isEnd) {
                      setStatusMsg("Loading...");
                      setSize((prev) => prev + 1);
                    } else {
                      setStatusMsg("No more notifications");
                    }
                  }
                }}>
                {getNotification()}
                {statusMsg && (
                  <p className="text-center text-sm text-gray-400 p-2">{statusMsg}</p>
                )}
              </div>
            </>)
          }
        </div>


        <img className="w-6 h-6 md:w-7 md:h-7 lg:w-12 lg:h-12 rounded-full object-cover ring-2 ring-gray-500" src={ProfileImage} onClick={() => show === true ? setShow(false) : setShow(true)} />
        {show === true && <div className="absolute top-full w-full bg-primary shadow-md shadow-black rounded-sm flex flex-col text-[clamp(10px,1vw,12px)]
                text-text_secondary p-2 gap-1">
          <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-light" onClick={() => console.log("going to /players/username")}> profile </button>
          <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-light" onClick={() => console.log("going to /settings")}> settings </button>
          <button className="text-left hover:opacity-50 hover:bg-white hover:text-black hover:rounded-sm lg:pl-2 pl-1 font-bold" onClick={() => logout()}> logout </button>
        </div>}
      </div>
    </>
  )
}
