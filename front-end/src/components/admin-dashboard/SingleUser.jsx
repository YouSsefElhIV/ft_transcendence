import { useContext, useEffect, useState } from "react"
import UserStatus from "./UserStatus"
import { Ban, ChevronsDown, ChevronsUp, OctagonPause, Pen, TimerOff, Trash, UserShield } from "lucide-react"
import Dialogs from "./Dialogs"
import api from "../AuthComponents/axiosInstance"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../../contexts/AuthContext"


export default function SingleUser ( { currUser, setSuccessMessage, getPlayers, users, nameTodelete, setNameTodelete } ){

    const [ image, setImage ] = useState(null)
    const [ timer, setTimer ] = useState()
    const { username } = useContext(AuthContext)
    const nav = useNavigate()

    useEffect ( () => {
        
        const fetchImage = async () =>{
            try{
                const username = currUser.username
                const imageResponse = await api.get(`/images/${username}`,
                {
                    responseType: "blob"
                })
            setImage(URL.createObjectURL(imageResponse?.data))
            }catch(e){
                console.log(e)
            }
        }

        fetchImage()

    }, [])

    const setUpConfirmation = async (currUser, type) => {

        console.log(new Date().toISOString())
        const dialog = document.getElementById(type)
        dialog.showModal();

        setNameTodelete(currUser.username)
    }

    return ( <div>

                <div className='bg-gradient-to-r from-primary to-transparent group grid grid-cols-[3fr_1fr_1fr_3fr] lg:grid-cols-[2fr_1fr_1fr_1fr_1.5fr] border-b-[1px] border-border_color pl-5 place-items-center relative lg:p-2'> { /* this is for the TOP, the lables line */}
                    <div className='self-center justify-self-start flex group lg:ml-5 hover:cursor-pointer' onClick={() => nav(`/players/${currUser.username}`)}>
                        <img className="w-6 h-6 lg:w-12 lg:h-12 rounded-full object-cover ring-1 ring-gray-600" src={ image }/>
                        <div className='flex flex-col p-0 m-0'>
                            <div className='flex flex-row gap-1 items-center'>
                                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-semibold pl-2 hover:cursor-pointer`} > { currUser.username } </label>
                                { currUser.role === 'ADMIN' ?  <UserShield strokeWidth={1} className='text-bright_golden w-2 xl:w-8 h-[10px] xl:h-[20px]'/> : "" }
                            </div>
                            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-extralight pl-2 overflow-auto scrollbar-none max-w-[80px] lg:max-w-[100%] hover:cursor-pointer text-nowrap`} >{ currUser.email }</label>
                        <div className='group-hover:block hidden bg-red-'>
                            <label className='text-success_text text-[clamp(5px,1vw,10px)] font-medium '>rapid:{currUser.rapidElo }</label>
                            <label className='text-bright_golden text-[clamp(5px,1vw,10px)] font-medium pl-1 lg:pl-2'>blitz:{currUser.blitzElo }</label>
                            <label className='text-golden text-[clamp(5px,1vw,10px)] font-medium pl-1 lg:pl-2'>bullet:{currUser.bulletElo }</label>
                        </div>
                        </div>


                    
                    </div>
                    <UserStatus currUser={ currUser }  />

                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-normal ml-1 p-3 pb-5`} > { currUser.oauthProvider } </label>
                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-extralight ml-1 p-3 pb-5`} > { currUser.joiningDate.slice(0,10) } </label>

                    <div className='flex'>
                        { currUser.username === username ? <></> : (currUser.suspendTime !== null && new Date(currUser.suspendTime) > new Date())
                            ? <TimerOff strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "unSuspendDialog")}}  />
                            : <OctagonPause strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "suspendDialog")}}  />}
                        { currUser.username === username ? <></> : currUser.isBanned
                            ? <Ban strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer'onClick={() => { setUpConfirmation(currUser, "unBanDialog")}}  />
                            : <Ban strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer'onClick={() => { setUpConfirmation(currUser, "banDialog")}}  />}
                        { currUser.username !== username && <Trash strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={ () => { setUpConfirmation(currUser, "deleteDialog")} }  /> }
                        { <Pen strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] 
                        h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={ () => { setUpConfirmation(currUser, "modifyDialog")} }  /> }

                            <Dialogs nameTodelete={nameTodelete} setNameTodelete={setNameTodelete} 
                            setSuccessMessage={setSuccessMessage}  timer={timer} setTimer={setTimer} getPlayers={ getPlayers } user={ users }/>

                            { currUser.username === username ? <></> : currUser.role === 'USER'
                                ? <ChevronsUp strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "promoteDialog")}} />
                                : <ChevronsDown strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "demoteDialog")}} />}
                        
                    </div>
                </div>
                </div>
                )
}