import { ArrowUpRight, Search, Swords } from "lucide-react";
import OneGameHistory from "./OneGameHistory";
import DivLabel from "./DivLabel";
import { useEffect, useState } from "react";
import api from "../AuthComponents/axiosInstance";
import PaginationButtons from "../admin-dashboard/PaginationButtons";
import { toast } from "sonner";


export default function GameHistoryTab( { username } ){

    const [ mode, setMode ] = useState("all")
    const [ result, setResult ] = useState("all")
    const [ games, setGames ] = useState([])
    const [ pageNo, setPageNo ] = useState(0)
    const [ totalPages, setTotalPages ] = useState(0)
    const [ currPage, setCurrPage ] = useState(0)

    useEffect ( () => {

        const fetchGames = async () => {
            try{
                const response = await api.get(`/games/${username}`,{
                    params: {
                        pageNo,
                        sortByMode: mode,
                        sortByResult: result
                    }
                })


                setGames(response?.data?.content)
                setTotalPages(response?.data?.totalPages)
                if (response?.data?.totalPages === 1){
                    setCurrPage(0)
                }
                else
                    setCurrPage(response?.data?.number)

            }catch(e){
                toast.error(e.message);
            }

        }

        fetchGames()

    }, [username, mode, result, pageNo])

    return (
        <div className="bg-primary border-[1px] border-border_color rounded-md">
            <div className="flex flex-2 justify-between p-3 ">
                <DivLabel icon={Swords} title="Game history" viewAll="false" />
            </div>
                <div className="grid sm:grid-cols-[0.3fr_0.3fr_1.3fr] grid-cols-1 gap-1 sm:gap-4 mb-4 px-2">
                    <select value={mode} onChange={(e) => setMode(e.target.value)} className="border border-[#2b294f] bg-[#171630] px-2.5 py-2 text-[10px] text-[#d0cfdd] outline-none">
                        <option value={"all"}>All</option>
                        <option value={"rapid"}>Rapid</option>
                        <option value={"blitz"}>Blitz</option>
                        <option value={"bullet"}>Bullet</option>
                    </select>

                    <select value={result} onChange={(e) => setResult(e.target.value)} className="border border-[#2b294f] bg-[#171630] px-2.5 py-2 text-[10px] text-[#d0cfdd] outline-none">
                        <option value={"all"}>All</option>
                        <option value={"win"}>Win</option>
                        <option value={"lost"}>Lost</option>
                        <option value={"draw"}>Draw</option>
                    </select>
                </div>
                <div className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] text-text_secondary px-4 pb-2 text-[10px] border-b-[1px] border-border_color">
                    <span>Opponent</span>
                    <span>Result</span>
                    <span>Type</span>
                    <span>Date</span>
                </div>
                {(games === null || games.length === 0)
                    ? <span className="text-[8px] flex items-center justify-center p-4 text-text_primary opacity-50"> No games yet </span>
                    :games.map( (game) => {
                        return <OneGameHistory username={game.opponentUsername} date={game.timestamp.split('T')[0]}
                        type={game.gameType} gameId={game.game_id} key={game.game_id}
                        result={ game.results === 'draw' ? "DRAW"
                                                    : ( (game.opponentColor === 'white' && game.results === 'white win') || (game.opponentColor === 'black' && game.results === 'black win') )
                                                    ? "LOST" : "WIN"
                                                 } />
                })}
                <PaginationButtons totalPages={ totalPages } currPage={ currPage } setPageNo={ setPageNo } users={ games } />

        </div>
    )
}