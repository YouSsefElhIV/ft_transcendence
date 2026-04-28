
'use client';
import { Chess } from 'chess.js';
import { useMemo, useRef, useState } from 'react';

import { Chessboard, defaultPieces, PieceDropHandlerArgs, PieceHandlerArgs, PieceRenderObject, SquareHandlerArgs } from 'react-chessboard';


let isCheck: boolean = false;

export default function Bord(p: any)  {
	const [squareStyles, setSquareStyles] = useState<Record<string, React.CSSProperties>>({});
	const chessGameRef = useRef(new Chess());
	const chessGame = chessGameRef.current;

	const [newPostion, setNewPosition] = useState(chessGame.fen());

	let lowserKing: String;

	function	onPieceDrop({sourceSquare, targetSquare, piece}: PieceDropHandlerArgs)
	{
		if (!targetSquare)
			return false;
		try {
			chessGame.move({
				from: sourceSquare,
				to: targetSquare
			});
			setNewPosition(chessGame.fen());
			setTimeout(makeRandomMove, 1000);
			return (true);
		}
		catch {
			return (false);
		}
	}

	if (chessGame.isCheckmate() && !isCheck)
	{
		isCheck = true;
		function getKing(): String{
			const bord = chessGameRef.current.board();
			for (let i = 0; i < 8; i++) {
				for (let j = 0; j < 8; j++) {
					const pi = bord[i][j];
					if (pi && pi.type === 'k' && pi.color === 'b')
						return (`${String.fromCharCode(97 + j)}${8 - i}`);
				}
			}
			
		}
		lowserKing = getKing();


		setSquareStyles(prev => {
			const newSquareStyles = {
			  ...prev
			};
			if (newSquareStyles[lowserKing]) {
				delete newSquareStyles[lowserKing];
			} else {
				newSquareStyles[lowserKing] = {
					backgroundColor: 'rgba(255, 0, 0, 0.5)'
				};
			}
			return newSquareStyles;
		  });

	}
	else if (chessGame.isDraw())
	{
		alert("Draw");
	}
	else if (chessGame.isStalemate())
	{
		alert("Stelmate");
	}

	function onSquareClick() {
		setSquareStyles({});
	  }


	  function onSquareRightClick(args: SquareHandlerArgs, isCheck: Boolean) {
		setSquareStyles(prev => {
		  const newSquareStyles = {
			...prev
		  };
		  if (!isCheck) {
			if (newSquareStyles[args.square]) {
				delete newSquareStyles[args.square];
			} else {
				newSquareStyles[args.square] = {
				backgroundColor: 'rgba(255, 0, 0, 0.3)'
				};
			}
		}
			else {
				if (newSquareStyles[args.square]) {
					delete newSquareStyles[args.square];
				} else {
					newSquareStyles[args.square] = {
						backgroundColor: 'rgba(255, 0, 0, 0.5)'
					};
				}
			}
		  return newSquareStyles;
		});
	  }
	//   function	canDragPieceW({piece}: PieceHandlerArgs) {
	// 	return piece.pieceType[0] === 'w';
	//   }
	
	//   function	canDragPieceB({piece}: PieceHandlerArgs) {
	// 	return piece.pieceType[0] === 'b';
	//   }
	function makeRandomMove() {
		const possibleMoves = chessGame.moves();
		if (chessGame.isGameOver()) {
			return;
		  }
		const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
		chessGame.move(randomMove);
		setNewPosition(chessGame.fen());
	}
	const customPieces: PieceRenderObject = {
		...defaultPieces,
		wP: props => <img src="game/white/w_pon.png"></img>,
		wK: props => <img src="game/white/w_king.png"></img>,
		wN: props => <img src="game/white/w_knight.png"></img>,
		wQ: props => <img src="game/white/w_qween.png"></img>,
		wR: props => <img src="game/white/w_rook.png"></img>,
		wB: props => <img src="game/white/w_bishop.png"></img>,

		bP: props => <img src="game/black/b_pon.png"></img>,
		bK: props => <img src="game/black/b_king.png"></img>,
		bN: props => <img src="game/black/b_knight.png"></img>,
		bQ: props => <img src="game/black/b_qween.png"></img>,
		bR: props => <img src="game/black/b_rook.png"></img>,
		bB: props => <img src="game/black/b_bishop.png"></img>,
	  };
	const chessboardOptions = {
		// canDragPiece: canDragPiece,
		onSquareClick,
		onSquareRightClick,
		onPieceDrop,
		squareStyles,
		position: newPostion,
		pieces: customPieces,
		customSquareStyles: {
			lowserKing: { backgroundColor: "rgba(255, 0, 0, 0.5)" }
		},
		darkSquareStyle: {
			backgroundColor: '#131B2E'
		},
		lightSquareStyle: {
			backgroundColor: 'rgb(67,56,202)'
		},
		alphaNotationStyle: {
			fontSize: '1.2vw',
			fontWeight: '700'
		},
		numericNotationStyle: {
			fontSize: '1.2vw',
			fontWeight: '700'
		},
		lightSquareNotationStyle: {
			color: 'rgb(19,27,46)'
		},
		darkSquareNotationStyle: {
			color: 'rgb(67,56,202)'
		},
		id: 'square-styles'
	  };

  return <div><Chessboard options={chessboardOptions}/></div>;
}