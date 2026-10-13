import { memo } from "react"
import CardTitle from "../ui-components/card-title"




function PanelTitle(){
    return (
        <div className={`mt-5 lg:mt-10 w-full min-w-[200px] mb-2 lg:mb-0`}>
            <CardTitle title="Admin dashboard" ></CardTitle>
            <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>
                View and manage all the users. Ban, unBan, delete, suspend or unsuspend.
            </h1>
        </div>
    )
}

export default memo(PanelTitle)