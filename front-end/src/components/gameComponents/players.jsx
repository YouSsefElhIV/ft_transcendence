import { useContext, useEffect, useState } from "react";
import { gameContext } from './game';

let time = 10;

export default function Players({color , turn, time}) {

  const data = useContext(gameContext);

  const [offline, setOffline] = useState(30);


  const isOnline = true;

  let playerdata = {
    username: "",
    elo: "",
    image: "",
    color: ""
    };

    if (color === "white") {
        playerdata = {
            username: data.wusername,
            elo: data.welo,
            image: data.wimage,
            color: color
        };
    }

    if (color === "black") {
        playerdata = {
            username: data.busername,
            elo: data.belo,
            image: data.bimage,
            color: color
        };
    }


    // useEffect(() => {

    //   if (time <= 0 || playerdata.color !== turn)
    //     return;
    //   const intervalid = setInterval(() => {
    //     setTime((prev) => prev - 1);
    //   }, 1000);

    //   return () => {clearInterval(intervalid)};

    // }, [turn, time]);

    const format = (mytime) => {
      const min = Math.floor(mytime / 60);
      const sec = mytime % 60;
      return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }
  

  useEffect(() => {
    if (isOnline) return;

    const interval = setInterval(() => {
      setOffline(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOnline]);

  // const timeColor = turn === 1 ? "bg-[#7a6932]" : "";

  let timeColor = "";

  if (turn == "w" && color == "white")
    timeColor = "bg-[#7a6932]";
  else if (turn == "b" && color == "black")
    timeColor = "bg-[#7a6932]";
  return (
        <div className="flex justify-between items-center p-3 overflow-clip">
            <div className="flex p-2 gap-1">
              {/* <div className="relative"> */}
              {/* <img
                className="w-14 h-14 rounded-full flex border-2 border-solid border-gray-500"
                src={img}
              /> */}

              <div className="relative inline-block">
                    <img
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-500"
                      src={playerdata.image}
                      alt={playerdata.username}
                    />
                    <span
                      className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-1 ring-gray-500 ${
                        isOnline ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                </div>


              {/* <span class="top-0 left-7 absolute w-3.5 h-3.5 bg-green-500 rounded-full"></span> */}
              {/* </div> */}
              <div className="flex flex-col">
                <div className="flex flex-row gap-2">
                  <p className="font-bold text-white">{playerdata.username}</p>
                  <p className="font-sans text-gray-400">{playerdata.elo}</p>
                  <p className="font-sans text-yellow-700">{!isOnline && `Auto resign in ${offline}s`}</p>
                </div>
                {/* <div className="">pieces</div> */}
                <span className="text-gray-400 font-bold text-xl">♙</span>
                {/* <img src="https://www.svgrepo.com/show/504210/chess.svg" className="h-5 w-5 mt-auto"/> */}
                
              </div>
            </div>
            <div className={`h-14 w-24 ${timeColor} border-2 border-gray-500 rounded-xl flex items-center flex-col justify-center`}>
              <p className="text-white text-2xl font-semibold"> {/* try to change font to mono */}
                {format(time)}
              </p>
            </div>
          </div>
    )
}