


function InfoCol(props){
    return (
    <>
        <div className='flex flex-row gap-6 items-center'>
            <props.icon size={75} color="#997E25" strokeWidth={1.5} className="drop-shadow-[0_0_3px_black]"/>
            <div className='max-w-64 text-[20px] font-medium text-[#B8C0CC]'>
                {props.text}
            </div>
        </div>
    </>
    );
}

export default InfoCol;