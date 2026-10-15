import { Ban, ChevronsDown, ChevronsUp, OctagonPause, Pen, TimerOff, Trash, UserShield } from "lucide-react"
import Dialogs from "./Dialogs"
import { useState } from "react"




export default function UserRow ( { loading, users, setSuccessMessage, getPlayers } ){

    const [ timer, setTimer ] = useState()
    const [ nameTodelete, setNameTodelete ] = useState("")

    const setUpConfirmation = async (currUser, type) => {

        console.log(new Date().toISOString())
        const dialog = document.getElementById(type)
        dialog.showModal();

        setNameTodelete(currUser.username)
    }

    console.log("i got users === " + users)
    console.log("i got users.length === " + users.length)


    return (
        <>
                {loading === true ? <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2"> Loading users... </div> : users.length === 0
                    ?   <div className="flex items-center justify-center text-[#f5f5f5cb] font-bold text-[clamp(8px,1vw,12px)] p-2">
                            No user found
                        </div> 
                    : users.map( (currUser) =>  (<div key={currUser.email}>

                <div className='group grid grid-cols-[3fr_1fr_1fr_3fr] lg:grid-cols-[2fr_1fr_1fr_1fr_1.5fr] border-b-[1px] border-border_color pl-5 place-items-center relative lg:p-2'> { /* this is for the TOP, the lables line */}
                    <div className='self-center justify-self-start flex group lg:ml-5'>
                        <img className="w-6 h-6 lg:w-12 lg:h-12 rounded-full object-cover ring-1 ring-gray-600" src={ currUser.image }/>
                        <div className='flex flex-col p-0 m-0'>
                            <div className='flex flex-row gap-1 items-center'>
                                <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-semibold pl-2 `} > { currUser.username } </label>
                                { currUser.role === 'ADMIN' ?  <UserShield strokeWidth={1} className='text-bright_golden w-2 xl:w-8 h-[10px] xl:h-[20px]'/> : "" }
                            </div>
                            <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-extralight pl-2 overflow-auto scrollbar-none max-w-[80px] lg:max-w-[100%]`} >{ currUser.email }</label>
                        <div className='group-hover:block hidden bg-red-'>
                            <label className='text-success_text text-[clamp(5px,1vw,10px)] font-medium '>rapid:{currUser.rapidElo }</label>
                            <label className='text-bright_golden text-[clamp(5px,1vw,10px)] font-medium pl-1 lg:pl-2'>blitz:{currUser.blitzElo }</label>
                            <label className='text-golden text-[clamp(5px,1vw,10px)] font-medium pl-1 lg:pl-2'>bullet:{currUser.bulletElo }</label>
                            {/* <label className='text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-semibold pl-1 lg:pl-2'>DUO{currUser.duoElo }</label> */}
                        </div>
                        </div>


                    
                    </div>

                        { (currUser.suspendTime !== null && new Date(currUser.suspendTime) > new Date())
                            && <div className='flex flex-row items-center gap-2 border-golden lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-light_golden
                            lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                            <div className='bg-bright_golden h-2 w-2  rounded-full'></div>
                            <label className='text-bright_golden text-[clamp(8px,1vw,12px)] hidden lg:block'>Suspended</label>
                        </div>
                        }

                        { !currUser.isBanned && (currUser.suspendTime === null || new Date(currUser.suspendTime) < new Date()) && <div className='flex flex-row items-center gap-1 border-success_border lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-success_card_bg
                        lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                            <div className='bg-success_text h-2 w-2  rounded-full'>
                                
                            </div>
                            <label className='text-success_text text-[clamp(8px,1vw,12px)]  hidden lg:block'>Online</label>
                        </div>}


                        {/* <div className='flex flex-row items-center gap-2 border-gray-600 lg:border-[1px] p-1 lg:p-2 rounded-2xl
                        lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                            <div className='bg-gray-600 h-2 w-2 rounded-full'>
                                
                            </div>
                            <label className='text-gray-600 text-[clamp(8px,1vw,12px)]  hidden lg:block'>Offline</label>
                        </div> */}


                        {currUser.isBanned && <div className='flex flex-row items-center gap-2 border-error_border lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-error_card_bg
                        lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                            <div className='bg-error_text h-2 w-2 rounded-full'>
                                
                            </div>
                            <label className='text-error_text text-[clamp(8px,1vw,12px)]  hidden lg:block'>banned</label>
                        </div>}

                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-normal ml-1 p-3 pb-5`} > { currUser.oauthProvider } </label>
                    <label className={`text-[#f5f5f5cb] text-[clamp(8px,1vw,12px)] font-extralight ml-1 p-3 pb-5`} > { currUser.joiningDate.slice(0,10) } </label>

                    <div className='flex'>
                        { (currUser.suspendTime !== null && new Date(currUser.suspendTime) > new Date())
                            ? <TimerOff strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "unSuspendDialog")}}  />
                            : <OctagonPause strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "suspendDialog")}}  />}
                        { currUser.isBanned
                            ? <Ban strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer'onClick={() => { setUpConfirmation(currUser, "unBanDialog")}}  />
                            : <Ban strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer'onClick={() => { setUpConfirmation(currUser, "banDialog")}}  />}
                        <Trash strokeWidth={1} className='text-error_text bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={ () => { setUpConfirmation(currUser, "deleteDialog")} }  />
                        <Pen strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={ () => { setUpConfirmation(currUser, "modifyDialog")} }  />

                            <Dialogs nameTodelete={nameTodelete} setNameTodelete={setNameTodelete} 
                            setSuccessMessage={setSuccessMessage}  timer={timer} setTimer={setTimer} getPlayers={ getPlayers } user={ users }/>

                            { currUser.role === 'USER'
                                ? <ChevronsUp strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "promoteDialog")}} />
                                : <ChevronsDown strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[20px] h-[20px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 cursor-pointer' onClick={() => { setUpConfirmation(currUser, "demoteDialog")}} />}
                        
                    </div>
                </div>
                </div>))}
        </>
    )
}