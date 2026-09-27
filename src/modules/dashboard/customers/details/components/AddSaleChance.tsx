"use client";

import { ResponsiveModal } from "st/components/Modal";

const AddSaleChance = () => {
    return (
        <>
            {/* <Button></Button> */}
            <ResponsiveModal sheetBreakpoints={["xs", "sm"]} defaultOpen={true} >
                <div className="p-24x">
                    <p>تست</p>
                </div>
            </ResponsiveModal>
        </>

    );
}

export default AddSaleChance;