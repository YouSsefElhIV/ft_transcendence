package com.ft_chess.ft_trans.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ft_chess.ft_trans.DTO.MovesHistory;
import com.github.bhlangonijr.chesslib.Board;
import com.github.bhlangonijr.chesslib.Piece;
import com.github.bhlangonijr.chesslib.Side;
import com.github.bhlangonijr.chesslib.Square;
import com.github.bhlangonijr.chesslib.game.Game;
import com.github.bhlangonijr.chesslib.move.Move;
import com.github.bhlangonijr.chesslib.move.MoveList;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class chessRules {

    private final ObjectMapper mapper;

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
            String fen) {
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
                    promotionPiece);
        } else {
            move = new Move(
                    fromSquare,
                    toSquare);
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

    public boolean isDraw(String fen, List<String> moveHistory, String san) {
        Board board = new Board();
        int i = 0;

        try {
            while (i < moveHistory.size()) {
                MovesHistory extractMove = mapper.readValue(moveHistory.get(i), MovesHistory.class);
                // Move move = null;
                // board.doMove(extractMove.getSan());
                // move.setSan();
                board.doMove(extractMove.getSan());
                System.out.println(board.toString());
                i++;
            }
            if (san != null) {
                // Move move = null;
                // move.setSan(san);
                board.doMove(san);
            }
        } catch (Exception e) {
            System.err.println(e);
        }
        return board.isDraw();
    }

    public Piece getPiece(Square sq, String fen) {
        Board board = new Board();
        board.loadFromFen(fen);

        if (board.getEnPassant().equals(sq)) {
            if (board.getSideToMove().equals(Side.BLACK)) {
                return Piece.WHITE_PAWN;
            } else if (board.getSideToMove().equals(Side.WHITE)) {
                return Piece.BLACK_PAWN;
            }
        }

        return board.getPiece(sq);
    }

    public String getNewFen(String to, String from, String promotion, String fen) {

        Board board = new Board();
        board.loadFromFen(fen);

        Square sq1 = Square.fromValue(from.toUpperCase());
        Square sq2 = Square.fromValue(to.toUpperCase());
        Side sideToMove = board.getSideToMove();

        if (promotion != null) {
            Piece prom = getPromotionPiece(promotion, sideToMove);
            board.doMove(new Move(sq1, sq2, prom));
        } else
            board.doMove(new Move(sq1, sq2));

        return (board.getFen());
    }

    public String getSan(String to, String from, String promotion, String fen) {

        Board board = new Board();
        board.loadFromFen(fen);

        Square sq1 = Square.fromValue(from.toUpperCase());
        Square sq2 = Square.fromValue(to.toUpperCase());
        Side sideToMove = board.getSideToMove();
        Move move;

        if (promotion != null) {
            Piece prom = getPromotionPiece(promotion, sideToMove);
            move = new Move(sq1, sq2, prom);
        } else
            move = new Move(sq1, sq2);

        MoveList allMove = new MoveList(fen);
        allMove.add(move);

        return (allMove.toSanArray()[0]);
    }

    // This method return Map of String and String for "fen", "san" and "uci"

    public Map<String, String> getData(String to, String from, String promotion, String fen) {
        Map<String, String> res = new HashMap<>();

        Board board = new Board();
        board.loadFromFen(fen);

        String side = board.getSideToMove() == Side.WHITE ? "white" : "black";

        Square sq1 = Square.fromValue(from.toUpperCase());
        Square sq2 = Square.fromValue(to.toUpperCase());
        Piece piece = getPiece(sq2, fen);

        Side sideToMove = board.getSideToMove();
        Move move;

        if (promotion != null) {
            Piece prom = getPromotionPiece(promotion, sideToMove);
            move = new Move(sq1, sq2, prom);
        } else
            move = new Move(sq1, sq2);

        String uci = move.toString();
        board.doMove(move);

        MoveList allMove = new MoveList(fen);
        allMove.add(move);

        res.put("fen", board.getFen());
        res.put("san", allMove.toSanArray()[0]);
        res.put("uci", uci);
        res.put("turn", side);
        res.put("from", from);
        res.put("to", to);
        if (piece != Piece.NONE)
            res.put("piece", piece.getFanSymbol());
        else
            res.put("piece", "none");
        return res;
    }

}
