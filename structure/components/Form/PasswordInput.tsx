import React, { useState } from "react";
import TextInput, { ITextInputProps } from "./TextInput";
import { IconEye, IconEyeClosed } from "icons";

const PasswordInput: React.FC<ITextInputProps> = (props) => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const type = showPassword ? "text" : "password";
  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const Left = showPassword ? (
    <IconEyeClosed
      onClick={togglePassword}
      className="text-font-neutral cursor-pointer"
    />
  ) : (
    <IconEye
      onClick={togglePassword}
      className="text-font-neutral cursor-pointer "
    />
  );

  return (
    <TextInput
      {...props}
      type={type}
      Left={Left}
      placeholder={props.placeholder ?? "********"}
    />
  );
};

export default PasswordInput;
