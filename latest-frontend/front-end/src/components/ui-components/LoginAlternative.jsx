

function LoginAlternaive(props){
    return (
        <>
        <a className={` w-full h-[50px] lg:h-[60px] mb-2`} href={props.href} >
            <button className={`flex justify-center gap-6 text-text_primary font-normal items-center 
                hover:opacity-80 bg-secondary w-full h-[50px] lg:h-[60px] 
                rounded-md  border-transparent border-[1px]`}>

                    <img src={props.source} alt='ss' className='h-[clamp(32px,1.2vw,40px)]'></img>
                    
                    {props.placeholder}
            
            </button>
        </a>
        </>
    );
}

export default LoginAlternaive;