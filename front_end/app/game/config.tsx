
import { Chessboard, defaultPieces, PieceRenderObject, SquareHandlerArgs } from 'react-chessboard';

export const piece: any = [{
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
        }
    }
]



export  const   conf = [
    {
        onSquareClick,
        onSquareRightClick,
        squareStyles,
        pieces: customPieces,
        id: 'square-styles'
    }
]