import { useEffect, useState } from "react"
import PaginationButtons from "../admin-dashboard/PaginationButtons"
import PanelTitle from "../admin-dashboard/PanelTitle"
import SearchBar from "../admin-dashboard/SearchBar"
import SuccessPopUp from "../admin-dashboard/SuccessPopUp"
import TableHead from "./TableHead"
import UserRow from "./UserRow"
import api from "../AuthComponents/axiosInstance"



export default function Leaderboard() {
    const [users, setUsers] = useState([])

    const [pageNo, setPageNo] = useState(0)
    const [sortBy, setSortBy] = useState("rapid")
    const [findUser, setFindUser] = useState(null)


    const [totalPages, setTotalPages] = useState()
    const [currPage, setCurrPage] = useState(0)


    const [loading, setLoading] = useState(false)

    const getPlayers = async () => {

        console.log("find user == " + find)


        console.log("sending the req with: pageNo == " + pageNo + " sortby == " + sortBy + " search for == " + findUser);
        try {
            setLoading(true)
            const response = await api.get(`/get-users`, {
                params: {
                    pageNo,
                    sortBy: sortBy,
                    searchFor: findUser
                }
            })
            console.log(response?.data)
            console.log(response?.data?.content)

            setUsers(response?.data?.content)
            setTotalPages(response?.data?.totalPages)
            if (response?.data?.totalPages === 1) {
                setCurrPage(0)
            }
            else
                setCurrPage(response?.data?.number)
            console.log("TOTAL PAGES ===== " + response?.data?.totalPages)
            console.log("CURR PAGES ===== " + response?.data?.number)

        } catch (e) {
            console.log(e)
            console.log(e?.response)
            console.log(e?.status)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getPlayers()
    }, [pageNo, findUser, sortBy])


    return (
        <div className="h-full w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col overflow-hidden">
            <div className="h-full w-full bg-gray-950/85 backdrop-blur-md p-2 sm:p-4 lg:p-6 flex flex-col lg:flex-row gap-3 lg:gap-6 justify-center overflow-hidden">
                <div className='overflow-auto flex justify-center items-center flex-col w-full lg:w-[60%] xl:w-[50%] m-1 md:m-5 p-1 md:p-5 pt-0 gap-0 md:gap-5'>

                    <div className='w-full flex flex-col xl:flex-row items-center pl-2 pr-2 lg:pl-10 lg:pr-10 '>
                        <PanelTitle title={"Leaderboard"} subtitle={" Play, Improve, and climb higher in the rankings."} />
                        <SearchBar placeholder=" Search for user..." setFindUser={setFindUser} setPageNo={setPageNo} />
                    </div>

                    <div className="flex justify-start w-[100%] gap-5 pl-5">
                        <button className={`border-[1px] hover:opacity-60 text-[clamp(10px,1vw,12px)] rounded-md p-2 pl-4 pr-4
                    ${sortBy === "rapid" ? "font-semibold border-golden text-golden" : "text-text_primary font-extralight border-border_color"} `}
                            onClick={() => setSortBy("rapid")} >RAPID</button>
                        <button className={`border-[1px] hover:opacity-60 text-[clamp(10px,1vw,12px)] rounded-md p-2 pl-4 pr-4
                    ${sortBy === "blitz" ? "font-semibold border-golden text-golden" : "text-text_primary font-extralight border-border_color"} `}
                            onClick={() => setSortBy("blitz")} >BLITZ</button>
                        <button className={`border-[1px] hover:opacity-60 text-[clamp(10px,1vw,12px)] rounded-md p-2 pl-4 pr-4
                    ${sortBy === "bullet" ? "font-semibold border-golden text-golden" : "text-text_primary font-extralight border-border_color"} `}
                            onClick={() => setSortBy("bullet")} >BULLET</button>
                    </div>

                    <div className='border-[1px] border-border_color rounded-md text-text_primary w-full overflow-auto scrollbar-thin h-full'> { /* this is for the full panel*/}

                        <TableHead setSortBy={setSortBy} />

                        <UserRow loading={loading} users={users} sortBy={sortBy} />

                        <PaginationButtons totalPages={totalPages} currPage={currPage} setPageNo={setPageNo} users={users} />
                    </div>

                </div>
            </div>
        </div>
    )
}

