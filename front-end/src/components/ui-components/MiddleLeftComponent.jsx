
function MiddleLeftComponent(){
    return (
<>
    <div className='flex flex-col w-[50%]'>
        <div className={`text-text_primary text-[40px] max-[2210px]:text-[30px] [webkit-text-stroke:1px_black] font-black`}>
            Compete
        </div>
        <div className={`text-text_primary font-black text-[40px] max-[2210px]:text-[30px] mb-5`}>
            along side<span className={`text-golden`}> Friends.</span>
        </div>
        <hr className={`border-golden border max-w-[35%] mb-5`} />
        <div className={`text-text_secondary  text-[30px] max-[2210px]:text-[20px] max-w-[65%]`}>
            Join and try our new <span className={`text-golden`}>2v2 mode</span> with your friend
        </div>
    </div>
</>
    );
}


export default MiddleLeftComponent;