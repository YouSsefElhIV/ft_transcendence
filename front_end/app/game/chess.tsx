
'use client';
// import { resourceUsage } from "process";
// import React from "react";
import * as client from "../../client/events"

interface PlayerData {
	img: string;
	name: string;
	elo: number;
	color: boolean;
}


const horizontal = ["a", "b", "c", "d", "e", "f", "g", "h"]
const virtical = ["1", "2", "3", "4", "5", "6", "7", "8"]


// function    is_white(i: number)
// {
// 	if (i % 2 === 0 )
// 		return (true);
// 	else
// 		return (false);
// }



// function	get_id(x: number, y: number, check: number, color: Boolean)
// {
// 	let res;

// 	if (!color)
// 	{
// 		if (y === 7 && check === 0)
// 			res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
// 		if (x === 7 && check === 0)
// 			res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;

// 		if (y === 7 && check === 1)
// 			res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
// 		if (x === 7 && check === 1)
// 			res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;
// 		if (x === 7 && y === 7)
// 			res = (<>
// 						<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">
// 							{8 - x}
// 						</span>
// 						<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">
// 							{horizontal[7 - y]}
// 						</span>
// 					</>);
// 	}
// 	else
// 	{
// 		if (y === 0 && check === 0)
// 			res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
// 		if (x === 0 && check === 0)
// 			res = <span className="absolute font-bold text-[#0f1728] flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;

// 		if (y === 0 && check === 1)
// 			res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">{8 - x}</span>;
// 		if (x === 0 && check === 1)
// 			res = <span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">{horizontal[7 - y]}</span>;
// 		if (x === 0 && y === 0)
// 			res = (<>
// 						<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] top-0 left-0 p-2">
// 							{8 - x}
// 						</span>
// 						<span className="absolute font-bold text-indigo-500 flex items-center justify-center text-[1.2vw] bottom-0 right-0 p-2">
// 							{horizontal[7 - y]}
// 						</span>
// 					</>);
// 	}

// 	return res;
// }

// let	black_pon = 0;
// let b_rook = 0;
// let b_kn = 0;
// let b_b = 0;

// let white_pon = 0;
// let w_rook = 0;
// let w_kn = 0;
// let w_b = 0;


// function    put_image(x: number, y: number)
// {
// 	if (x === 1)
// 	{
// 		black_pon++;
// 		return (<img src="game/black/b_pon.png" className="cursor-grab" id={black_pon.toString()}></img>)
// 	}
// 	else if (x === 6)
// 	{
// 		white_pon++;
// 		return (<img src="game/white/w_pon.png" className="cursor-grab" id={white_pon.toString()}></img>)
// 	}
// 	else if (x === 7 && y === 0 || x === 7 && y === 7)
// 	{
// 		w_rook++;
// 		return (<img src="game/white/w_rook.png" className="cursor-grab" id={`w_rook-${w_rook}`}></img>)
// 	}
// 	else if (x === 7 && y === 6 || x === 7 && y === 1)
// 	{
// 		w_kn++;
// 		return (<img src="game/white/w_knight.png" className="cursor-grab" id={`w_kn-${w_kn}`}></img>)
// 	}
// 	else if (x === 7 && y === 2 || x === 7 && y === 5)
// 	{
// 		w_b++;
// 		return (<img src="game/white/w_bishop.png" className="cursor-grab" id={`w_b-${w_b}`}></img>)
// 	}
// 	else if (x === 7 && y === 3)
// 		return (<img src="game/white/w_king.png" className="cursor-grab" id="w_k"></img>)
// 	else if (x === 7 && y === 4)
// 		return (<img src="game/white/w_qween.png" className="cursor-grab" id="w_q"></img>)

// 	else if (x === 0 && y === 0 || x === 0 && y === 7)
// 	{
// 		b_rook += 1;
// 		return (<img src="game/black/b_rook.png" className="cursor-grab" id={`b_rook-${b_rook}`}></img>)
// 	}
// 	else if (x === 0 && y === 6 || x === 0 && y === 1)
// 	{
// 		b_kn++;
// 		return (<img src="game/black/b_knight.png" className="cursor-grab" id={`b_kn-${b_kn}`}></img>)
// 	}
// 	else if (x === 0 && y === 2 || x === 0 && y === 5)
// 	{
// 		b_b++;
// 		return (<img src="game/black/b_bishop.png" className="cursor-grab" id={`b_b-${b_b}`}></img>)
// 	}
// 	else if (x === 0 && y === 3)
// 		return (<img src="game/black/b_king.png" className="cursor-grab" id="b_k"></img>)
// 	else if (x === 0 && y === 4)
// 		return (<img src="game/black/b_qween.png" className="cursor-grab" id="b_q"></img>)
// 	return ;
// }



// function    bord(p: any)
// {
// 	let board = [];

// 	let k = 0;
// 	for (let i = 0; i < horizontal.length ; i++)
// 	{
// 		for (let j = virtical.length - 1; j >= 0; j--)
// 		{
// 			if (is_white(i + j + 2))
// 				board.push(<div className="relative bg-[#131B2E] place-content-center flex items-center justify-center aspect-square"
// 								key={k}
// 								id={horizontal[7 - j] + virtical[7 - i] + " black"}
// 								onContextMenu={client.changeBackground}
// 								onClick={client.hints}> {get_id(i, j, 1, p.p.data.color)} {put_image(i, j)}</div>)
// 			else
// 				board.push(<div className="relative bg-indigo-700 place-content-center flex items-center justify-center aspect-square"
// 								key={k}
// 								id={horizontal[7 - j] + virtical[7 - i] + " white"}
// 								onContextMenu={client.changeBackground}
// 								onClick={client.hints}> {get_id(i, j, 0, p.p.data.color)} {put_image(i, j)}</div>)
// 			k++;
// 		}
// 	}

// 	if (p.p.data.color)
// 		board.reverse();
// 	return (
// 		<>
// 		<div className="grid bg-black border-white/10 p-2 grid-cols-8 grid-rows-8 aspect-square" id="bord">
// 				{board}
// 		</div>

// 		</>
// 	)
// }


// export default bord;


import React from "react";


const pieces = ['rook', 'knight', 'bishop', 'qween', 'king', 'bishop', 'knight', 'rook'];


function getInitialBoard(color: number) {
	let board = [];

	for (let i = 0; i < 8; i++) {
		for (let j = 0; j < 8; j++) {
			const isDark = (i + j) % 2 === 0;
			const bgColor = isDark ? "bg-indigo-700" : "bg-[#131B2E]";
			const txtColor = isDark ? "text-[#131B2E]" : "text-indigo-700";


			const squerID = `${horizontal[i]}${virtical[j]}`

			let pic = null;
			if (i === 0) pic = `game/black/b_${pieces[j]}.png`;
			else if (i === 1) pic = "game/black/b_pon.png";
			else if (i === 6) pic = "game/white/w_pon.png";
			else if (i === 7) pic = `game/white/w_${pieces[j]}.png`;

			let picID = null;
			if (color === 0) {
				if (j === 0) picID = true
			}
			else {
				if (j === 7) picID = true;
			}

			board.push(
				<div
					key={`${i}-${j}`}
					className={`relative ${bgColor} place-content-center flex items-center justify-center aspect-square`}
					id={`${horizontal[i] + virtical[j]} ${isDark ? "black" : "white"}`}
					onContextMenu={client.changeBackground}
				>
					{pic && (
						<img
							src={pic}
						/>
					)}
					{picID && (
						<span className={`absolute font-bold ${txtColor} text-[1.2vw] top-0 left-0 p-2`}>{virtical[7 - i]}</span>
					)}
					{
						(!color ? i === 7 : i === 0) ? (
							<span className={`absolute font-bold ${txtColor} bottom-0 right-0 p-2 text-[1.2vw]`}>
								{horizontal[j]}
							</span>
						) : null
					}
				</div>
			);
		}
	}
	return board;
}

export default function Bord(p: any) {
	const [board, setBoard] = React.useState(getInitialBoard(p.p.data.color));
	const [isMounted, setIsMounted] = React.useState(false);

	

	React.useEffect(() => {
		setIsMounted(true);
	}, []);

	let displayBoard = [...board];

	if (p.p.data.color) {
		displayBoard.reverse();
	}
	// const [newBoard, setNewBoard] = React.useState(displayBoard);

	// function reverseIt()
	// {
	// 	setNewBoard(perv => [...perv].reverse());
	// }
	if (!isMounted) {
		return <div className="aspect-square bg-black" />; // Loading state or empty board
	}

	return (
		<>
			<div
				className="grid bg-black border-white/10 p-2 grid-cols-8 grid-rows-8 aspect-square"
				id="bord"
			>
				{displayBoard}
			</div>

			{/* <button className="btn" onClick={reverseIt}>reverse</button> */}
		</>
	);
}