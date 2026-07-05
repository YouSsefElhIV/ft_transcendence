import { useEffect, useState } from "react";

let time = 10;
const data = new Date();

export default function Players({name, elo, color, img, turn}) {

  const [offline, setOffline] = useState(30);
  const isOnline = false;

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

  const timeColor = turn === 1 ? "bg-[#7a6932]" : "";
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
                      src={img}
                      alt={name}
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
                  <p className="font-bold text-white">{name}</p>
                  <p className="font-sans text-gray-400">{elo}</p>
                  <p className="font-sans text-yellow-700">{!isOnline && `Auto resign in ${offline}s`}</p>
                </div>
                {/* <div className="">pieces</div> */}
                <span className="text-gray-400 font-bold text-xl">♙</span>
                {/* <img src="https://www.svgrepo.com/show/504210/chess.svg" className="h-5 w-5 mt-auto"/> */}
                
              </div>
            </div>
            <div className={`h-14 w-24 ${timeColor} border-2 border-gray-500 rounded-xl flex items-center flex-col justify-center`}>
              <p className="text-white text-2xl font-semibold"> {/* try to change font to mono */}
                10:00
              </p>
            </div>
          </div>
    )
}