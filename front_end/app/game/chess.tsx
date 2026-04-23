import { resourceUsage } from "process";
import React from "react";


const horizontal = ["a", "b", "c", "d", "e", "f", "g", "h"]
const virtical = ["1", "2", "3", "4", "5", "6", "7", "8"]


function    is_white(i: number)
{
	if (i % 2 === 0 )
		return (true);
	else
		return (false);
}



function	get_id(x: number, y: number, check: number)
{
	let res;
	if (y === 7 && check === 0)
		res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
	if (x === 7 && check === 0)
		res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;

	if (y === 7 && check === 1)
		res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
	if (x === 7 && check === 1)
		res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;
	if (x === 7 && y === 7)
		res = (<>
					<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">
						{8 - x}
					</span>
					<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">
						{horizontal[7 - y]}
					</span>
				</>);
	return res;
}


function    put_image(x: number, y: number)
{
	if (x === 1)
		return (<img src="game/black/b_pon.png" className="cursor-pointer"></img>)
	else if (x === 6)
		return (<img src="game/white/w_pon.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 0)
		return (<img src="game/white/w_rook.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 7)
		return (<img src="game/white/w_rook.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 6)
		return (<img src="game/white/w_knight.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 1)
		return (<img src="game/white/w_knight.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 2)
		return (<img src="game/white/w_bishop.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 3)
		return (<img src="game/white/w_king.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 4)
		return (<img src="game/white/w_qween.png" className="cursor-pointer"></img>)
	else if (x === 7 && y === 5)
		return (<img src="game/white/w_bishop.png" className="cursor-pointer"></img>)

	else if (x === 0 && y === 0)
		return (<img src="game/black/b_rook.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 7)
		return (<img src="game/black/b_rook.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 6)
		return (<img src="game/black/b_knight.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 1)
		return (<img src="game/black/b_knight.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 2)
		return (<img src="game/black/b_bishop.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 3)
		return (<img src="game/black/b_king.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 4)
		return (<img src="game/black/b_qween.png" className="cursor-pointer"></img>)
	else if (x === 0 && y === 5)
		return (<img src="game/black/b_bishop.png" className="cursor-pointer"></img>)
	return ;
}


function    bord()
{

	let board = [];

	let k = 0;
	for (let i = 0; i < horizontal.length ; i++)
	{
		for (let j = virtical.length - 1; j >= 0; j--)
		{
			if (is_white(i + j + 2))
				board.push(<div className="relative bg-[#131B2E] place-content-center flex items-center justify-center aspect-square" key={k} id="box"> {get_id(i, j, 1)} {put_image(i, j)}</div>)
			else
				board.push(<div className="relative bg-indigo-700 place-content-center flex items-center justify-center aspect-square" key={k} id="box"> {get_id(i, j, 0)} {put_image(i, j)}</div>)
			k++;
		}
	}


	return (
		<>
		<div className="grid bg-black border-white/10 p-2 flex-wrap grid-cols-8 grid-rows-8 aspect-square">
				{board}
		</div>

		</>
	)
}


export default bord;