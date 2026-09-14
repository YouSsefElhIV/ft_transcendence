package com.ft_chess.ft_trans.services;

import org.springframework.stereotype.Service;

import com.github.bhlangonijr.chesslib.Board;
import com.github.bhlangonijr.chesslib.Piece;
import com.github.bhlangonijr.chesslib.Side;
import com.github.bhlangonijr.chesslib.Square;
import com.github.bhlangonijr.chesslib.move.Move;
import com.github.bhlangonijr.chesslib.move.MoveList;

@Service
public class chessRules {
    // public boolean checkMove(String moveTo, String moveFrom, String fen) {
    //     Move move = new Move(Square.fromValue(moveFrom.toUpperCase()), Square.fromValue(moveTo.toUpperCase()));
    //     Board board = new Board();
    //     board.loadFromFen(fen);

    //     if (board.isMoveLegal(move, true))
    //         return true;
    //     else
    //         return false;
    // }
    private Piece getPromotionPiece(String promotion, Side side) {


    return switch (promotion.toLowerCase()) {

        case "q" -> side == Side.WHITE
                ? Piece.WHITE_QUEEN
                : Piece.BLACK_QUEEN;

        case "r" -> side == Side.WHITE
                ? Piece.WHITE_ROOK
                : Piece.BLACK_ROOK;

        case "b" -> side == Side.WHITE
                ? Piece.WHITE_BISHOP
                : Piece.BLACK_BISHOP;

        case "n" -> side == Side.WHITE
                ? Piece.WHITE_KNIGHT
                : Piece.BLACK_KNIGHT;

        default -> side == Side.WHITE ? Piece.WHITE_QUEEN : Piece.BLACK_QUEEN;
    };
}
    public boolean checkMove(
        String to,
        String from,
        String promotion,
        String fen
) {
    Board board = new Board();
    board.loadFromFen(fen);

    Square fromSquare = Square.fromValue(from.toUpperCase());
    Square toSquare = Square.fromValue(to.toUpperCase());

    Side side = board.getSideToMove();

    Move move;

    if (promotion != null) {
        Piece promotionPiece = getPromotionPiece(promotion, side);


        move = new Move(
            fromSquare,
            toSquare,
            promotionPiece
        );
    } else {
        move = new Move(
            fromSquare,
            toSquare
        );
    }

    return board.legalMoves().contains(move);
}

    public Side getSideMove(String fen) {
        Board board = new Board();
        board.loadFromFen(fen);
        
        return (board.getSideToMove());
    }

    public String getFirstFen() {
        Board board = new Board();
        return (board.getFen());
    }

    public boolean isCheckMate(String fen) {
        Board board = new Board();
        board.loadFromFen(fen);

        return board.isMated();
    }

    public boolean isStaleMate(String fen) {
        Board board = new Board();
        board.loadFromFen(fen);
        return board.isStaleMate();
    }

    public boolean isDraw(String fen) {
        Board board = new Board();
        board.loadFromFen(fen);
        return board.isDraw();
    }

    public Piece getPiece(Square sq, String fen) {
        Board board = new Board();
        board.loadFromFen(fen);
        return board.getPiece(sq);
    }
    

}
