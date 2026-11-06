import { ChevronLeft, ChevronRight } from "lucide-react";






export default function PaginationButtons( { totalPages, users, setPageNo, currPage } ){
    return (
            <div className={`text-text_secondary flex items-center justify-center h-6 lg:h-12 w-full bg-secondary gap-5 ${totalPages === 1 || users.length === 0 ? "hidden" : ""} `}  >
                <div className={`flex items-center justify-center`}>
                    <ChevronLeft strokeWidth={1} className={`${ currPage === 0 ? "opacity-50" : "" }`} />
                    <button disabled={ currPage === 0 ? true : false } className={ `text-[clamp(8px,1vw,12px)] disabled:opacity-50 disabled:cursor-not-allowed`}
                    onClick={() => setPageNo(currPage - 1) } >Previouse</button>
                </div>
                <label className={`text-[clamp(8px,1vw,12px)] font-semibold `}> {currPage + 1} / {totalPages} </label>
                <div className='flex items-center justify-center'>
                    <button disabled={currPage === ( totalPages - 1 ) ? true : false} className='text-[clamp(8px,1vw,12px)] disabled:opacity-50 disabled:cursor-not-allowed'
                    onClick={() => setPageNo(currPage + 1) }>Next</button>
                    <ChevronRight strokeWidth={1} className={`${ ( currPage + 1 ) === totalPages ? "opacity-50" : "" }`} />
                </div>
            </div>
    )
}