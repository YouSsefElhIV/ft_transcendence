import { UserGroup, House, Gamepad2, Trophy, MessageSquare, MessagesSquare } from 'lucide-react'
import { useContext } from 'react'
import { AuthContext } from '../../contexts/AuthContext'

export default function Tabs(){

    const { role } = useContext(AuthContext)

    return (
        <>
            <div className="flex items-center gap-4 md:gap-10 xl:gap-13">

                <a href="/home" >
                    <div className="flex justify-between items-center">
                        <House color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1}/>
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Home</label>
                    </div>   
                </a>
                <a href="/chat" >
                    <div className="flex justify-between items-center">
                        <MessagesSquare  color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} />
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Chat</label>
                    </div>  
                </a>
                <a href="/leaderboard" >
                    <div className="flex justify-between items-center">
                        <Trophy  color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} />
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Leaderboard</label>
                    </div>  
                </a>
                {role !== undefined && role === "ADMIN" &&
                    <a href="/admin-dashboard" >
                        <div className="flex justify-between items-center">
                            <UserGroup  color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} />
                            <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Admin dashboard</label>
                        </div>  
                    </a>
                }


            </div>
        </>
    )
}