
'use client';
import React from "react";
import * as fak from "../db/mockData";

export default function Form({ user }: { user: fak.ChatMessage }) {
  const [messages, setMessages] = React.useState<fak.ChatMessage[]>([]);

//   const [camMsg, setCamMsg] = React.useState<fak.ChatMessage[]>([]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const msgText = formData.get("msg") as string;
    
    if (!msgText.trim()) return; // Skip empty messages
    
    const newMessage: fak.ChatMessage = {
      img: user.img,
      name: user.name,
      msg: msgText
    };
    setMessages(prev => [...prev, newMessage]);


    // setCamMsg(prev => [...prev, newMessage]);


    e.currentTarget.reset();
  }

  return (
    <div className="bg-black w-auto h-full flex flex-col gap-2 p-1">
      {/* Scrollable message area */}
      <div className="bg-white w-auto h-full pl-2 pr-2 overflow-y-auto">
        {messages.map((msg, index) => (
          <div className="chat chat-start" key={index}>
            <div className="chat-image avatar">
              <div className="w-10 rounded-full">
                <img alt={msg.name} src={msg.img} />
              </div>
            </div>
            <div className="chat-header">{msg.name}</div>
            <div className="chat-bubble">{msg.msg}</div>
          </div>
        ))}
        
        {/* Optional: static test message (remove before submission) */}
        {/* <div className="chat chat-end">...</div> */}

        {/* {camMsg.map((msg, i) => (
            <div className="chat chat-end" key={i}>
                <div className="chat-image avatar">
                    <div className="w-10 rounded-full">
                        <img alt={msg.name} src={msg.img} />
                    </div>
                </div>
                <div className="chat-header">{msg.name}</div>
                <div className="chat-bubble">{msg.msg}</div>
            </div>
        ))} */}

      </div>
      
      {/* Input form */}
      <form className="bg-red-400 w-auto h-[8%] items-center flex gap-5 justify-center p-2" 
            onSubmit={handleSubmit}
            method="POST">
        <div className="bg-black w-[90%]">
          <input 
            type="text" 
            className="input w-full text-white font-mono" 
            placeholder="Message" 
            name="msg" 
          />
        </div>
        <div className="bg-blue-500">
          <button type="submit" className="btn">Send</button>
        </div>
      </form>
    </div>
  );
}