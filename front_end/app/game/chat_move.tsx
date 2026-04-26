
import React from "react";

import Chats from "./chat";

import * as client from "../../client/moves"
import Form from "../../client/utils"

import * as fack from "../../db/mockData"



function move() {
    return (<div></div>)
}


function chat_move() {
    return (
        <>
            <div className="w-auto h-full flex flex-col">
                <div className="bg-white w-auto h-auto p-2 m-2 border-2 border-amber-950 overflow-scroll flex flex-row">
                    <div className="flex-1">
                        <input type="checkbox" aria-label="Chat" className="btn" />
                    </div>
                    <div className="flex-1">
                        <input type="checkbox" aria-label="Move" className="btn" />
                    </div>
                    <div className="flex">
                        <input type="checkbox" aria-label="Info" className="btn" />
                    </div>
                </div>
                <Form user={fack.mockMessages[0]}></Form>
            </div>
        </>
    )
}


export default chat_move;