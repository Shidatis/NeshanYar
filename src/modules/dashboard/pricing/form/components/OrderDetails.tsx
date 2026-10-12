"use client";
import { useFormContext } from "react-hook-form";
import Button from "st/components/Button";
const OrderDetails = () => {
    const { reset } = useFormContext();
    const onResetForm = ()=>{
        reset();
    }
    return (
        <div>
            <Button onPress={onResetForm} variant="outlined" color="primary" className="w-full">پاک کردن اطلاعات  </Button>
        </div>
    );
}

export default OrderDetails;