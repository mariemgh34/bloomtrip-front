import { useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

const PasswordInput = ({ value, onChange, placeholder }) => {
  const [isShowPassword, setIsShowPassword] = useState(false);

  return (
    <div className="flex items-center bg-cream/60 border border-petal px-5 rounded-xl mb-4 focus-within:border-plum focus-within:ring-2 focus-within:ring-plum/20 transition">
      <input
        value={value}
        onChange={onChange}
        type={isShowPassword ? "text" : "password"}
        placeholder={placeholder || "Password"}
        className="w-full text-sm py-3 mr-3 bg-transparent outline-hidden placeholder:text-ink/40"
      />

      <button
        type="button"
        onClick={() => setIsShowPassword(!isShowPassword)}
        className="text-plum cursor-pointer"
      >
        {isShowPassword ? <FaRegEye size={20} /> : <FaRegEyeSlash size={20} />}
      </button>
    </div>
  );
};

export default PasswordInput;