
function LoginAlternaive(props){
    return (
        <>
        <button className='flex justify-center gap-14 text-[#F5F5F5] font-normal items-center 
            hover:opacity-80 bg-[#16233e85] w-full h-[50px] lg:h-[80px] 
            mb-2 rounded-md hover:shadow-[#000000] hover:shadow-sm border-[#16233E] border-[1px]' >

                <img src={props.source} alt='ss' className='h-[clamp(32px,1.2vw,40px)]'></img>
                
                {props.placeholder}
        
        </button>
        </>
    );
}

export default LoginAlternaive;