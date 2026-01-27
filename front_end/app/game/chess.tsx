import { resourceUsage } from "process";
import React from "react";


const horizontal = ["a", "b", "c", "d", "e", "f", "g", "h"]
const virtical = ["1", "2", "3", "4", "5", "6", "7", "8"]


function    is_white(i)
{
    if (i % 2 === 0 )
        return (true);
    else
        return (false);
}


function    put_image(x, y)
{
    if (x === 1)
        return (<img src="game/black/b_pon.png" className=""></img>)
    else if (x === 6)
        return (<img src="game/white/w_pon.png" className=""></img>)
    else if (x === 7 && y === 0)
        return (<img src="game/white/w_rook.png"></img>)
    else if (x === 7 && y === 7)
        return (<img src="game/white/w_rook.png"></img>)
    else if (x === 7 && y === 6)
        return (<img src="game/white/w_knight.png"></img>)
    else if (x === 7 && y === 1)
        return (<img src="game/white/w_knight.png"></img>)
    else if (x === 7 && y === 2)
        return (<img src="game/white/w_bishop.png"></img>)
    else if (x === 7 && y === 3)
        return (<img src="game/white/w_king.png"></img>)
    else if (x === 7 && y === 4)
        return (<img src="game/white/w_qween.png"></img>)
    else if (x === 7 && y === 5)
        return (<img src="game/white/w_bishop.png"></img>)

    else if (x === 0 && y === 0)
        return (<img src="game/black/b_rook.png"></img>)
    else if (x === 0 && y === 7)
        return (<img src="game/black/b_rook.png"></img>)
    else if (x === 0 && y === 6)
        return (<img src="game/black/b_knight.png"></img>)
    else if (x === 0 && y === 1)
        return (<img src="game/black/b_knight.png"></img>)
    else if (x === 0 && y === 2)
        return (<img src="game/black/b_bishop.png"></img>)
    else if (x === 0 && y === 3)
        return (<img src="game/black/b_king.png"></img>)
    else if (x === 0 && y === 4)
        return (<img src="game/black/b_qween.png"></img>)
    else if (x === 0 && y === 5)
        return (<img src="game/black/b_bishop.png"></img>)
    return ;
}


function    bord()
{

    let board = [];

    for (let i = 0; i < horizontal.length ; i++)
    {
        for (let j = virtical.length - 1; j >= 0; j--)
        {
            if (is_white(i + j + 2))
                board.push(<div className="bg-amber-100 place-content-center grid">{put_image(i, j)}</div>)
            else
                board.push(<div className="bg-indigo-900 place-content-center grid">{put_image(i, j)}</div>)

        }
    }


    return (
        <>
        <div className="border bg-black w-full h-full p-2 collapse  flex-wrap grid-cols-8 grid-rows-8">
                {board}
        </div>
        </>
    )
}


export default bord;