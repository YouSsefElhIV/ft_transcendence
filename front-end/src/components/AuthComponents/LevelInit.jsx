import { Navigate, useNavigate } from 'react-router-dom';
import GoldenButton from '../ui-components/GoldenButton'
import TopCard from '../ui-components/TopCard'
import { CircleChevronRight} from "lucide-react"
import { useContext, useState } from 'react'
import axios from 'axios';
import api from './axiosInstance'
import { AuthContext } from '../../App';


function LevelInit(){

    const [level, setLevel] = useState(5);
    const { authenticated, setup, setSetup, setAuthenticated, twoFa } = useContext(AuthContext)
    const nav = useNavigate()

    const setUpAccount = async () => {
        try{

            const response = await api.post("/register/setup",
            {
                level: level
            })
            setSetup(true)
        }catch(e){
            if (axios.isAxiosError(e)){
                if (e.response?.status === 401)
                    setAuthenticated(false)
                else if (e.response?.status === 403){
                    console.log("not autheticated.. or some shit.")
                }
                else if (e.response?.status === 400){
                    console.log("bad request.")
                }
            }
            else{
                console.log(e);
            }
        }
    }

    if (!authenticated)
        return <Navigate to="/login"/>
    else if (authenticated && setup){
        console.log("########going home")
        return <Navigate to="/home" />
    }
    else if (authenticated && !setup)
        return( <>

            <TopCard title="Your chess experience" subtitle="Please select the one that describe your level"/>
            <div className='flex flex-col gap-3 items-center w-full'>
                <button className={`${level=== 1 ? `border-golden border-2 bg-transparent text-white` : `border-none bg-text_secondary`}
                rounded-lg w-full h-14 text-[clamp(15px,1.2vw,20px)]`} 
                onClick={()=> setLevel(1)}>Never played before</button>
                <button className={`${level=== 2 ? `border-golden border-2 bg-transparent text-white` : `border-none bg-text_secondary`} 
                rounded-lg w-full h-14 text-[clamp(15px,1.2vw,20px)]`} 
                onClick={()=> setLevel(2)}>Played a few times</button>
                <button className={`${level=== 3 ? `border-golden border-2 bg-transparent text-white` : `border-none bg-text_secondary`} 
                rounded-lg w-full h-14 text-[clamp(15px,1.2vw,20px)]`} 
                onClick={()=> setLevel(3)}>Have a solid understanding</button>
                <button className={`${level=== 4 ? `border-golden border-2 bg-transparent text-white` : `border-none bg-text_secondary`} 
                rounded-lg w-full h-14 text-[clamp(15px,1.2vw,20px)] mb-10`} 
                onClick={()=> setLevel(4)}>Advance player</button>
            </div>
            <div className='flex justify-center w-full'>
                <GoldenButton image={CircleChevronRight} disable={level} placeholder="Get started" 
                onClick={()=> setUpAccount()}></GoldenButton>
            </div>
    </>);
}

export default LevelInit;