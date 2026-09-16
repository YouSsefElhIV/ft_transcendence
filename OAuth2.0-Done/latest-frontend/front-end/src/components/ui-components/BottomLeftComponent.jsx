
import { ChartNoAxesColumn, Trophy, Users } from 'lucide-react'
import InfoCol from './InfoCol'

function BottomLeftComponent(){
    return (
        <>
        <div className='flex flex-wrap gap-8 '>
            <InfoCol icon={Users} text="Play online vs real player from all over the world"/>
            
            <div className=' border-x-[1px] border-[#d1cfcf4f] '/>

            <InfoCol icon={ChartNoAxesColumn} text="Analyze your games and improve"/>

            <div className=' border-x-[1px] border-[#d1cfcf4f] '/>

            <InfoCol icon={Trophy} text="Join clubs and tournaments"/>
        </div>
        </>
    );
}

export default BottomLeftComponent;