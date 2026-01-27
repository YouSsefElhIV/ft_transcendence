import React from "react";

import Chats from "./chat";


function    move()
{
    return (<div></div>)
}

function chat_move() {
    return (
        <>
            <div className="p-1 ml-4 bg-linear-to-b bg-amber-500 inline-grid w-full">
                <div className="moves bg-red-500">
                    <h3 className="border-b border-amber-300">MOVES</h3>
                    {move()}
                </div><div className="chat bg-green-600">
                    <Chats/>
                    <h3 className="border-b border-amber-300">CHAT</h3>
                </div>
            </div>
        </>
    )
}


export default chat_move;