import { UserGroup, House, Gamepad2, Trophy } from 'lucide-react'
import { AuthContext } from '../../App'
import { useContext } from 'react'

export default function Tabs(){

    const { role } = useContext(AuthContext)

    return (
        <>
            <div className=" flex items-center gap-4 md:gap-10 xl:gap-13">

                <a href="http://localhost:5173/home" >
                    <div className="flex justify-between items-center">
                        <House color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1}/>
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Home</label>
                    </div>   
                </a>
                <a href="http://localhost:5173/play" >
                    <div className="flex justify-between items-center">
                        <Gamepad2  color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} />
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Play</label>
                    </div>  
                </a>
                <a href="http://localhost:5173/leaderboard" >
                    <div className="flex justify-between items-center">
                        <Trophy  color='#f5f5f5cb' className='w-[15px] md:w-[20px] xl:w-[65px] h-[35px]' strokeWidth={1} />
                        <label className={`text-[#f5f5f5cb] hidden md:block text-[clamp(10px,1vw,23px)] font-normal ml-1`}>Leaderboard</label>
                    </div>  
                </a>
                {role === "ADMIN" && 
                    <a href="http://localhost:5173/admin-dashboard" >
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