import React from 'react'
import Side from '../comp/Side'
import  fack from '../../db/fak'

function page() {
  return (
    // <div>page</div>

    <Side data={fack[0]}/>
  )
}


export default page
