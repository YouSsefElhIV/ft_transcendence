import { useGetOnline } from "../PlayerComponents/PlayerImage"


export default function UserStatus( { currUser } ){
    
    const isOnline = useGetOnline(currUser.username)
    
    return (
                         (isOnline === false && currUser.isBanned === false &&  ( currUser.suspendTime === null || new Date(currUser.suspendTime) < new Date())) ? 
                                <div className='flex flex-row items-center gap-2 border-gray-600 lg:border-[1px] p-1 lg:p-2 rounded-2xl
                                    lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                                    <div className='bg-gray-600 h-2 w-2 rounded-full'>

                                    </div>
                                    <label className='text-gray-600 text-[clamp(8px,1vw,12px)]  hidden lg:block'>Offline</label>
                                </div> 
                            : (isOnline === true && currUser.isBanned === false &&  ( currUser.suspendTime === null || new Date(currUser.suspendTime) < new Date())) ? 
                                <div className='flex flex-row items-center gap-1 border-success_border lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-success_card_bg
                                    lg:relative absolute left-8 bottom-2 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                                    <div className='bg-success_text h-2 w-2  rounded-full'></div>

                                    <label className='text-success_text text-[clamp(8px,1vw,12px)]  hidden lg:block'>Online</label>
                                </div>
                            : currUser.isBanned === true ?
                                <div className='flex flex-row items-center gap-2 border-error_border lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-error_card_bg
                                    lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                                    <div className='bg-error_text h-2 w-2 rounded-full'>

                                    </div>
                                    <label className='text-error_text text-[clamp(8px,1vw,12px)]  hidden lg:block'>banned</label>
                                </div>
                            :
                            (currUser.suspendTime != null && new Date(currUser.suspendTime) > new Date() ) ? 
                                <div className='flex flex-row items-center gap-2 border-golden lg:border-[1px] p-1 lg:p-2 rounded-2xl lg:bg-light_golden/50
                                    lg:relative absolute left-8 bottom-3 group-hover:bottom-6 lg:left-0 lg:bottom-0 lg:group-hover:bottom-0'>
                                    <div className='bg-bright_golden h-2 w-2  rounded-full'></div>
                                    <label className='text-bright_golden text-[clamp(8px,1vw,12px)] hidden lg:block'>Suspended</label>
                                </div>
                            :
                            ""

    )
}