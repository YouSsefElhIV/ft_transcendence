


import SearchBar from './SearchBar'
import { CircleCheck } from 'lucide-react'

import { useContext, useEffect, useState } from 'react'
import api from '../AuthComponents/axiosInstance'
import { ErrorContext } from '../../App'
import TableHead from './TableHead'
import UserRow from './UserRow'
import PaginationButtons from './PaginationButtons'
import PanelTitle from './PanelTitle'
import SuccessPopUp from './SuccessPopUp'


export default function AdminPanel() {

    const [users, setUsers] = useState([])

    const [pageNo, setPageNo] = useState(0)
    const [sortBy, setSortBy] = useState(null)
    const [sortDirection, setSortDirection] = useState("ASC")
    const [findUser, setFindUser] = useState(null)

    const [totalPages, setTotalPages] = useState()
    const [currPage, setCurrPage] = useState(0)

    const { successMessage, setSuccessMessage } = useContext(ErrorContext)

    const [loading, setLoading] = useState(false)

    const getPlayers = async () => {

        console.log("find user == " + find)


        console.log("sending the req with: pageNo == " + pageNo + " sortby == " + sortBy + " search for == " + findUser + " sortdir == " + sortDirection);
        try {
            setLoading(true)
            const response = await api.get(`/admin/get-users`, {
                params: {
                    pageNo,
                    sortBy: sortBy,
                    searchFor: findUser,
                    sortDirection: sortDirection
                }
            })
            console.log(response?.data)
            console.log(response?.data?.content)

            setUsers(response?.data?.content)
            setTotalPages(response?.data?.totalPages)
            if (response?.data?.totalPages === 1) {
                console.log("only one")
                setCurrPage(0)
            }
            else {

                console.log("more than one")
                setCurrPage(response?.data?.number)
            }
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
        console.log("....................")
        getPlayers()
    }, [pageNo, findUser, sortBy, sortDirection])


    return (
        <div className="h-full w-full bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans flex flex-col overflow-hidden">
            <div className="h-full w-full bg-gray-950/85 backdrop-blur-md p-2 sm:p-4 lg:p-6 flex flex-col lg:flex-row gap-3 lg:gap-6 overflow-hidden">
                <div className='w-full max-w-7xl mx-auto h-full flex flex-col items-center p-3 sm:p-5 lg:p-8 gap-4 sm:gap-6 overflow-x-hidden'>
                    {successMessage && <SuccessPopUp successMessage={successMessage} />}

                    <div className='w-full flex flex-col xl:flex-row items-center pl-2 pr-2 lg:pl-10 lg:pr-10 '>
                        <PanelTitle title={"Admin dashboard"} subtitle={"View and manage all the users. Ban, unBan, delete, suspend or unsuspend."} />
                        <SearchBar placeholder=" Search for user..." setFindUser={setFindUser} setPageNo={setPageNo} />
                    </div>

                    <div className='border-[1px] border-border_color rounded-md text-text_primary w-full overflow-auto scrollbar-thin'> { /* this is for the full panel*/}

                        <TableHead sortDirection={sortDirection} setSortDirection={setSortDirection} setSortBy={setSortBy} />

                        <UserRow users={users} loading={loading} setSuccessMessage={setSuccessMessage} getPlayers={getPlayers} />

                        <PaginationButtons totalPages={totalPages} currPage={currPage} setPageNo={setPageNo} users={users} />
                    </div>

                </div>
            </div>
        </div>
    )
}

