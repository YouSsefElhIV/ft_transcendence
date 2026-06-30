
function LoginAlternaive(props){
    return (
        <>
            <button className={props.className} >
                <img src={props.source} alt='ss' className='h-[clamp(32px,1.2vw,40px)]'></img>
                {props.placeholder}
                </button>
        </>
    );
}

export default LoginAlternaive;