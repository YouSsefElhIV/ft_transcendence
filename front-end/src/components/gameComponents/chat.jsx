import { useEffect, useState } from "react"


export default function Chat() {

    const [input, setInput] = useState("");
    // const [msg, setMsg] = useState([]);
    const [msg, setMsg] = useState([]);
    const [pmsg, setPmsg] = useState([]);

    function changeStat(evnt) {
        setInput(evnt.target.value);
    }

    function handelSubmit(e) {
        e.preventDefault();

        // first we need to send data to spring boot to store and send it to another clients

        setMsg(prev => [...prev, {username: "ziyos", msg: input, time: new Date()}]);

        setInput('');
    }


    function getMsgs() {
        msg.forEach(it => console.log(it.msg));
        const result = msg.map((value, index) => {

            return (
                <div key={index} className="text-cyan-50 flex flex-col gap-2">
                    <h5>{value.username}</h5>
                    <p className="p-2 bg-gray-600 rounded-r-xl rounded-bl-xl w-fit pr-4 ">{value.msg}</p>
                    <small className="text-[10px] text-gray-400">{value.time.toLocaleTimeString()}</small>
                </div>
            )
        })

        console.log(result);
        return result;
    }

    useEffect(() => {
        const chatBox = document.getElementById("chat");
        chatBox.scrollTop = chatBox.scrollHeight;

    })


    return (
        <div className="w-full row-span-3 border-2 border-gray-700 rounded-xl flex flex-col text-white h-[650px]">

              <div className="w-full h-10 flex items-center justify-evenly overflow-hidden p-5 border-2 border-gray-700 rounded-xl">
                <div className="w-full flex flex-1 justify-around">
                  <button className="w-10 h-8">Chat</button>
                  <button className="h-8 overflow-hidden">Private Chat</button>
                </div>
                <div className="h-8 w-14 flex justify-between">
                  <svg className="w-fit"xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                  <p className="font-light">54</p>
                </div>
                <br></br>
              </div>

              <div id="chat" className=" w-full h-min flex-1 p-8 overflow-y-scroll overflow-x-hidden scroll-m-6 flex flex-col gap-2 min-h-0 scroll-smooth">
                {getMsgs()}
              </div>

              <div className="w-full h-14 p-2 border-2 border-gray-500 rounded-lg">
                <form onSubmit={handelSubmit} className="flex justify-between gap-4 w-full">
                    <input className="flex-1 rounded-lg border-2 border-gray-400 text-gray-300 bg-gray-500 pl-2" type="text"
                        onChange={changeStat} value={input}></input>
                    <button className="pl-2 pb-2 pr-2 border-2  border-gray-400 w-16 rounded-xl bg-gray-500" type="submit">
                        <div className="flex justify-center text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width={24} height={24}>
                            <path fill="none" d="M0 0h24v24H0z" />
                            <path fill="currentColor" d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z" />
                        </svg>
                        </div>
                    </button>
                </form>
              </div>
            </div>
    )
}