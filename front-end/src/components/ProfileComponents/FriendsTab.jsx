import { Search, User, Users } from "lucide-react";
import DivLabel from "./DivLabel";
import OneFriend from "./OneFriend";
import SearchBar from "../admin-dashboard/SearchBar";
import { useEffect, useState } from "react";
import PaginationButtons from "../admin-dashboard/PaginationButtons";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";


export default function FriendsTab( { username } ){

    const [ friends, setFriends ] = useState([])
    const [ pageNo, setPageNo ] = useState(0)
    const [ totalPages, setTotalPages ] = useState(0)
    const [ currPage, setCurrPage ] = useState(0)


    useEffect ( () => {
        const fetchFriends = async () => {
            try{

                const response = await api.get(`/friends/${username}`,{
                    params: {
                        pageNo
                    }
                })


                setFriends(response?.data?.content)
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

        fetchFriends()

    }, [pageNo, username])

    return (
    <div className=" bg-primary border-[1px] border-border_color rounded-md">
        <div className="flex flex-2 justify-between px-2 py-3">
            <DivLabel icon={Users} title="Friends" viewAll="false" />
        </div>
        <div className={`grid mb-2 ${(friends === null || friends.length === 0) ? "grid-rows" : "grid-cols-2" }`}>
            {
                (friends === null || friends.length === 0)
                ? <span className="text-[8px] flex items-center justify-center p-4 border-t-[1px] border-border_color text-text_primary opacity-50"> No friends yet </span>
                : friends.map( (friend) => {
                    return <OneFriend username={friend.username} elo={friend.elo} key={friend.username}/>
                })
            }
        </div>
        <PaginationButtons totalPages={ totalPages } currPage={ currPage } setPageNo={ setPageNo } users={ friends } />
    </div>
    )
}