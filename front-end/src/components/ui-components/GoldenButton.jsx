

function GoldenButton(props){
    return (
        <>
            <button disabled={props.disable === 5} className='flex disabled:text-[#f5f5f57a] disabled:bg-[#997e2580] disabled:cursor-not-allowed items-center justify-center gap-3 text-[#F5F5F5] bg-[#997E25] transition-colors duration-500 mt-2 w-full 
                    h-[50px] lg:h-[80px] text-[clamp(15px,1.2vw,20px)] font-semibold
                    hover:opacity-85 rounded-md hover:shadow-[#000000] hover:shadow-sm border-[#16233E] border-[1px]'>
                {props.disable === 5 ? "Please select from the above" : props.placeholder}
                {props.image &&  <props.image src={props.image} className={`${props.disable === 0 ? "opacity-65" : "opacity-100"} h-[clamp(20px,1.2vw,35px)]`}/>}
                </button>
        </>
    );
}

export default GoldenButton;