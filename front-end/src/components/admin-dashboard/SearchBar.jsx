import Input from "../ui-components/Input";
import { Search } from 'lucide-react'


export default function SearchBar ({ setFindUser, setPageNo }){

    return (
        <>
            <div className='relative mb-2 lg:mb-0 lg:mt-10 xl:w-[65%] w-full flex lg:justify-end'>
                <input placeholder="Search by username or email..." className={`bg-secondary placeholder:text-text_secondary placeholder:font-light w-full h-10 lg:h-14 rounded-lg
                    hover:placeholder:opacity-60 pl-10 lg:pl-14 text-text_secondary  text-[clamp(12px,1.2vw,22px)] border-border_color border-[2px] overflow-ellipsis`} 
                    onChange={ (e) => { setFindUser(e.currentTarget.value), setPageNo(0) }}/>
                <Search color="#F5F5F5" className='absolute top-5 left-2 lg:left-5 lg:top-7 -translate-y-1/2 lg:h-[35%] h-[30%]'/>
            </div>
        </>
    )
    
}