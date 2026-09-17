
function InfoCol(props){
    return (
    <>
        <div className='flex flex-row max-[1800px]:gap-1 gap-6 items-center'>
            <props.icon color="#997E25" strokeWidth={1.5} className={`drop-shadow-[0_0_3px_black] h-[75px] w-[75px] max-[2210px]:h-[45px]`} />
            <div className={`max-w-64 text-[20px] max-[2210px]:text-[15px]  font-medium text-text_secondary`}>
                {props.text}
            </div>
        </div>
    </>
    );
}

export default InfoCol;