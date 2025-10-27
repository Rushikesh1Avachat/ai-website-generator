import React from 'react'
import { PricingTable } from '@clerk/nextjs'

const Pricing = () => {
    return (
        <div className="flex  flex-col justify-center items-center w-full  h-[70%]">
            <h2 className="font-bold text-3xl my-5">Pricing</h2>
<div className="flex w-[800px] ">
            <PricingTable />
    </div>
        </div>
    )
}
export default Pricing
