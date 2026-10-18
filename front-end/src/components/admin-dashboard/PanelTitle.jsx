import { memo } from "react"
import CardTitle from "../ui-components/card-title"




function PanelTitle( { title, subtitle }){
    return (
        <div className={`mt-5 lg:mt-10 w-full min-w-[200px] mb-2 lg:mb-0`}>
            <CardTitle title={ title } ></CardTitle>
            <h1 className={`text-text_secondary font-semibold mb:2 lg:mb-5 flex justify-start text-[clamp(10px,1vw,15px)] ml-1`}>
                { subtitle }
            </h1>
        </div>
    )
}

export default memo(PanelTitle)