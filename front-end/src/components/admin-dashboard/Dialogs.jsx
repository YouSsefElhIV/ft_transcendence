import { useState } from 'react'
import api from '../AuthComponents/axiosInstance'
import { Ban, ChevronsDown, ChevronsUp, OctagonPause, Pen, TimerOff, Trash } from 'lucide-react'


export default function Dialogs({nameTodelete, setNameTodelete, setSuccessMessage, timer, setTimer, getPlayers}) {

    const [ date, setDate ] = useState(new Date().toISOString().split('T')[0])
    const [ time, setTime ] = useState(new Date().toISOString().split('T')[1].split('.')[0  ])
    const [ invalidDate, setInvalidDate ] = useState(true)

    const [ newElo, setNewElo ] = useState({
        rapid: 0,
        blitz: 0,
        bullet: 0
    })
    const [ invalidElo, setInvalidElo ] = useState({
        rapid: true,
        blitz: true,
        bullet: true
    })

    const successFunc = (msg, setSuccessMessage, timer, setTimer) => {
                setSuccessMessage(msg)
                clearTimeout(timer);
                setTimer(setTimeout(() => {
                    setSuccessMessage("");
                }, 4000))}

    const deleteUser = async () => {
        const deleteDialog = document.getElementById("deleteDialog")
        deleteDialog.close()
        setNameTodelete("")
        
        try {
            const response = await api.delete("/admin/delete-user",
            {
                data: {
                    username: nameTodelete
                }
            })
            getPlayers()
            successFunc("User has been removed", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    const banUser = async () => {
        const dialog = document.getElementById("banDialog")
        dialog.close()
        setNameTodelete("")
        
        try {
            const response = await api.post("/admin/ban",
            {
                username: nameTodelete
            })
            getPlayers()
            successFunc("User has been banned", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    const unBanUser = async () => {
        const dialog = document.getElementById("unBanDialog")
        dialog.close()
        setNameTodelete("")
        
        try {
            const response = await api.post("/admin/unban",
            {
                username: nameTodelete
            })
            getPlayers()
            successFunc("User has been unbanned", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    const promoteUser = async (name) => {
        
        const dialog = document.getElementById("promoteDialog")
        dialog.close()
        setNameTodelete("")
        
        try {
            const response = await api.post("/admin/grant-privilege",
            {
                username: name
            })
            getPlayers()
            successFunc("User has become an admin", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    const parseElo = (value, type) => {


        if (value === "" || !/^\d+$/.test(value) || value < 1 || value > 9999){
            console.log("WRONG ELO VALUE PROVIDED")
            setInvalidElo( (prev ) => ({
                ...prev,
                [type]: true
            }))
        }
        else{
            console.log("the values are: " + newElo.rapid+ " " + newElo.blitz + " " + newElo.bullet)
            
            setNewElo( (prev) => ({
                ...prev,
                [type]: value
            }))

            // if (type === "rapid" )
            //     setNewRapid(value)
            // else if (type === "blitz")
            //     setNewBlitz(value)
            // else if (type === "bullet")
            //     setNewBullet(value)

            setInvalidElo( (prev ) => ({
                ...prev,
                [type]: false
            }))
        }
        console.log("i have the errors: " + invalidElo.rapid, " " + invalidElo.blitz +  " " + invalidElo.bullet)

    }

    const modifyElo = async () => {
        
        const dialog = document.getElementById("modifyDialog")
        dialog.close()
        setNameTodelete("")

        try {
            const response = await api.post("/admin/update-rating",
            {
                username: nameTodelete,
                rapid: newElo.rapid,
                blitz: newElo.blitz,
                bullet: newElo.bullet
            })
            getPlayers()
            successFunc("User's elo has been updated", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }


    const demoteUser = async (name) => {
        
        const dialog = document.getElementById("demoteDialog")
        dialog.close()
        setNameTodelete("")

        try {
            const response = await api.post("/admin/revoke-privilege",
            {
                username: name
            })
            getPlayers()
            successFunc("User has lost his privileges as admin", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    // this should first valdate the date it should be todays date and valid and construct it to send one data not 2 seperate ones.
    // validate it in the backend as well ofc.
    // then send  the info, username and suspend time. the date and time.

    const suspendUser = async (name) => {
        const dialog = document.getElementById("suspendDialog")
        const currDate = new Date()
        const validDate = new Date( currDate.getTime() + 5 * 60 * 1000 )

        dialog.close()
        setNameTodelete("")

        console.log("i have time == " + time)
        console.log("i have date == " + date + " and that long shit == " + currDate.toISOString().split('T')[0])

        if (currDate.toISOString().split('T')[0] > date)
            setInvalidDate("date")
        else if (currDate.toISOString().split('T')[0] === date && time < currDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("time")
        else if (currDate.toISOString().split('T')[0] === date && time < validDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("short")
        else{
            console.log("i have date == " + date + " and time == " + time)
            try {
                const response = await api.post("/admin/suspend-user",
                {
                    username: name,
                    suspendTime: `${date}T${time}`
                })
                getPlayers()
                successFunc("User has been suspended", setSuccessMessage, timer, setTimer)
            }catch(e){
                console.log(e)
            }
        }
    }

    const unSuspendUser = async (name) => {
        
        const dialog = document.getElementById("unSuspendDialog")
        dialog.close()
        setNameTodelete("")

        try {
            const response = await api.post("/admin/unsuspand-user",
            {
                username: name
            })
            getPlayers()
            successFunc("suspend has been lifted", setSuccessMessage, timer, setTimer)
        }catch(e){
            console.log(e)
        }
    }

    // handle if the timeout is less than 5 minutes or time invalid, each need to show an error at the bottom with a valid message

    const initTime = (value) => {
        
        setTime(value)
        
        const currDate = new Date()
        const validDate = new Date( currDate.getTime() + 5 * 60 * 1000 )

        console.log(" value == " + value +  " and valid == " + validDate)

        if (currDate.toISOString().split('T')[0] > date)
            setInvalidDate("date")
        else if (currDate.toISOString().split('T')[0] === date && value < currDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("time")
        else if (currDate.toISOString().split('T')[0] === date && value < validDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("short")
        else
            setInvalidDate("")
    }

    const initDate = (value) => {
        
        setDate(value)

        const currDate = new Date()

        if (currDate.toISOString().split('T')[0] > value)
            setInvalidDate("date")
        else if (currDate.toISOString().split('T')[0] === value && time < currDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("time")
        else if (currDate.toISOString().split('T')[0] === value + 5000 && time < currDate.toISOString().split('T')[1].split('.')[0])
            setInvalidDate("short")
        else
            setInvalidDate("")
    }

    return (

<>
        <dialog id='deleteDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <Trash strokeWidth={1} className='text-error_text bg-error_bg/50 border-[1px] border-error_border lg:md sm:rounded-xl-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 ' />
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> delete user</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(5px,1vw,10px)] ml-1`}> This action is unreversable. The user will be deleted from the database </h1>
                <div className='flex flex-row justify-end gap-2 w-full'>
                <button className='flex items-center justify-center hover:brightness-125 border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const deleteDialog = document.getElementById("deleteDialog");deleteDialog.close()}}>Cancel</button>
                <button className='flex items-center justify-center hover:brightness-125 border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-error_card_bg border-error_border text-error_text' onClick={() => deleteUser(nameTodelete)}>delete</button>
                </div>
            </div>
        </dialog>


        <dialog id='promoteDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <ChevronsUp strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 ' />
                    <h1 className={`text-text_primary font-semibold text-[clamp(8px,1vw,12px)]`}>Grant privileges</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(5px,1vw,10px)] ml-1`}> this user will be able to execute admin actions </h1>
                <div className='flex flex-row justify-end gap-2 w-full'>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const updateDialog = document.getElementById("promoteDialog");updateDialog.close()}}>Cancel</button>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-success_card_bg border-success_border text-success_text' onClick={() => promoteUser(nameTodelete, "promoteDialog")}>Confirm</button>
                </div>
            </div>
        </dialog>


        <dialog id='banDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <div className='bg-error_bg/50 border-[1px] border-error_border rounded-md sm:rounded-xl'>
                        <Ban strokeWidth={1} className='text-error_text lg:mt-2 lg:m-2 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px] rounded-md p-1 2xl:p-2 ' />
                    </div>
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> Ban user</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(5px,1vw,10px)] ml-1`}> this user will no longer be able to login </h1>
                <div className='flex flex-row justify-end gap-2 w-full'>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const banDialog = document.getElementById("banDialog");banDialog.close()}}>Cancel</button>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-error_card_bg border-error_border text-error_text' onClick={() => banUser(nameTodelete, "banDialog")}>Confirm</button>
                </div>
            </div>
        </dialog>

        <dialog id='unBanDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <div className='bg-error_bg/50 border-[1px] border-error_border rounded-md sm:rounded-xl'>
                        <Ban strokeWidth={1} className='text-error_text lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px] rounded-md p-1 2xl:p-2 ' />
                    </div>
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> Unban user</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <div className='flex flex-row justify-end w-full gap-2 mt-2'>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const unBanDialog = document.getElementById("unBanDialog");unBanDialog.close()}}>Cancel</button>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-error_card_bg border-error_border text-error_text' onClick={() => unBanUser(nameTodelete, "unBanDialog")}>Confirm</button>
                </div>
            </div>
        </dialog>


        <dialog id='demoteDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <ChevronsDown strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2' />
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> revoke privileges</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(5px,1vw,10px)] ml-1`}> this user will no longer be able to execute admin actions </h1>
                <div className='flex flex-row justify-end gap-2 w-full'>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const updateDialog = document.getElementById("demoteDialog");updateDialog.close()}}>Cancel</button>
                <button className='flex items-center hover:brightness-125 justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-success_card_bg border-success_border text-success_text' onClick={() => demoteUser(nameTodelete, "demoteDialog")}>Confirm</button>
                </div>
            </div>
        </dialog>

        <dialog id='unSuspendDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <div className='bg-light_golden/50 border-[1px] border-bright_golden rounded-md sm:rounded-xl'>
                        <TimerOff strokeWidth={1} className='text-golden lg:mt-2 lg:m-2 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 ' />
                    </div>
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> unsuspend user</h1>
                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <div className='flex flex-row justify-end gap-2 w-full mt-4'>
                    <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const updateDialog = document.getElementById("unSuspendDialog");updateDialog.close()}}>Cancel</button>
                    <button className='flex items-center hover:brightness-125 justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-success_card_bg border-success_border text-success_text' onClick={() => unSuspendUser(nameTodelete, "unSuspendDialog")}>Confirm</button>
                </div>
            </div>
        </dialog>

        <dialog id='modifyDialog' className='bg-primary m-auto p-4 rounded-xl border-[1px] border-golden shadow-2xl backdrop:bg-black/70'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <Pen strokeWidth={1} className='text-gray-400 bg-secondary border-[1px] border-border_color lg:mt-2 lg:m-2 mr-1 2xl:w-[45px] w-[25px] 
                        h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 ' />
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> Update {`${ nameTodelete } `} ratings </h1>
                </div>
                
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                
                <div className='flex justify-between w-[80%] items-center rounded-md h-[6vh] 2xl:h-[3vh]'>
                    <h1 className={`text-text_secondary font-bold mb-2 text-[clamp(8px,1vw,12px)] ml-1 flex items-center justify-center`}> Rapid: </h1>
                    <input type="text" className='flex items-center justify-center bg-secondary border-[1px] border-border_color text-text_secondary [&::-webkit-calendar-picker-indicator]:invert rounded-lg text-center 2xl:w-[30%] w-[40%] lg:h-8 h-6 text-[clamp(5px,1vw,8px)] p-2' 
                    defaultValue={ 0 } onChange={ (e) => parseElo(e.currentTarget.value, "rapid") } />
                </div>

                <div className='flex justify-between w-[80%] items-center rounded-md h-[6vh] 2xl:h-[3vh]'>
                    <h1 className={`text-text_secondary font-bold mb-2 text-[clamp(8px,1vw,12px)] ml-1 flex items-center justify-center`}> Blitz: </h1>
                    <input type="text" className='flex items-center justify-center bg-secondary border-[1px] border-border_color text-text_secondary [&::-webkit-calendar-picker-indicator]:invert rounded-lg text-center 2xl:w-[30%] w-[40%] lg:h-8 h-6 text-[clamp(5px,1vw,8px)] p-2' 
                    defaultValue={ 0 } onChange={ (e) => parseElo(e.currentTarget.value, "blitz") } />
                </div>

                <div className='flex justify-between w-[80%] items-center rounded-md h-[6vh] 2xl:h-[3vh]'>
                    <h1 className={`text-text_secondary font-bold mb-2 text-[clamp(8px,1vw,12px)] ml-1 flex items-center justify-center`}> Bullet: </h1>
                    <input type="text" className='flex items-center justify-center bg-secondary border-[1px] border-border_color text-text_secondary [&::-webkit-calendar-picker-indicator]:invert rounded-lg text-center 2xl:w-[30%] w-[40%] lg:h-8 h-6 text-[clamp(5px,1vw,8px)] p-2' 
                    defaultValue={ 0 } onChange={ (e) => parseElo(e.currentTarget.value, "bullet") } />
                </div>

                <div className='flex flex-row justify-around w-full mt-6'>
                    <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' onClick={() => {const modifyDialog = document.getElementById("modifyDialog");modifyDialog.close()}}>Cancel</button>
                    <button disabled={ ( invalidElo.rapid === true || invalidElo.blitz === true || invalidElo.bullet === true ) ? true : false } className={`hover:brightness-125 flex items-center justify-center border-[1px] p-1 lg:p-2 lg:pl-4 lg:pr-4 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl 
                        bg-success_card_bg border-success_border text-success_text ${( invalidElo.rapid === true || invalidElo.blitz === true || invalidElo.bullet === true ) ? "opacity-50 cursor-not-allowed" : ""}`} onClick={() => modifyElo(nameTodelete, "modifyDialog")}>Save</button>
                </div>
            </div>
        </dialog>

        <dialog id='suspendDialog' className='bg-primary mx-auto p-4 rounded-xl border-[1px] border-border_color shadow-2xl backdrop:bg-black/70 max-w-[40%]'>
            <div className='flex justify-center items-center flex-col'>
                <div className='flex items-center'>
                    <div className='bg-light_golden/50 border-[1px] border-bright_golden rounded-md sm:rounded-xl'>
                        <OctagonPause strokeWidth={1} className='text-gray-400 lg:mt-2 lg:m-2 2xl:w-[45px] w-[25px] h-[25px] 2xl:h-[40px]  rounded-md p-1 2xl:p-2 ' />
                    </div>
                    <h1 className={`text-text_primary font-semibold mb:2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> Suspend user</h1>

                </div>
                <div className='w-[85%] border-[1px] border-border_color m-2'></div>
                <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(5px,1vw,10px)] ml-1`}> This user won't be able to access his account until the suspension expire </h1>
                <div className='flex flex-row justify-around w-full mt-6'>
                <div className='flex flex-col w-full'>
                    <h1 className={`text-text_secondary font-bold mb-2 flex justify-start text-[clamp(8px,1vw,12px)] ml-1`}> Suspension duration: </h1>
                    <div className='flex items-center justify-around flex-row mb-10 gap-2'>
                        <input type="date" className='flex bg-secondary border-[1px] border-border_color text-text_secondary [&::-webkit-calendar-picker-indicator]:invert rounded-lg text-center w-[50%] lg:h-8 h-6 sm:text-[12px] text-[8px] p-0 sm:p-2'
                            min={new Date().toISOString().split("T")[0]} defaultValue={new Date().toISOString().split("T")[0]} 
                            onChange={(e) => initDate(e.currentTarget.value)} />
                        <input type="time" className='flex bg-secondary border-[1px] border-border_color text-text_secondary [&::-webkit-calendar-picker-indicator]:invert rounded-lg text-center w-[50%] lg:h-8 h-6 sm:text-[12px] text-[8px] p-0 sm:p-2'
                         defaultValue={new Date().toISOString().split('T')[1].split('.')[0]} 
                        onChange={(e) => initTime(e.currentTarget.value) } />
                    </div>
                    <button className={`flex items-center justify-center border-[1px] p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl bg-light_golden hover:brightness-125 border-bright_golden text-text_primary mb-2
                    ${invalidDate ? "cursor-not-allowed opacity-50" : " opacity-100 cursor-pointer"}`}
                        onClick={() => suspendUser(nameTodelete)} disabled={invalidDate.length > 0}>Suspend</button>
                    <button className='flex items-center hover:brightness-125 justify-center border-[1px] border-border_color p-1 lg:p-2 text-[clamp(8px,1vw,12px)] rounded-lg lg:rounded-xl text-text_primary' 
                        onClick={() => {const suspendDialog = document.getElementById("suspendDialog");suspendDialog.close()}}>Cancel</button>

                </div>
                </div>
            </div>
        </dialog>
        </>
    )
}
