import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCircleExclamation } from "react-icons/fa6";
import { validateEmail } from "../../utils/helper";
import PasswordInput from "../../components/Input/PasswordInput";
import axiosinstance from "../../utils/axiosinstance";  

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin =  async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address :(");
      return;
    }

    if (!password) {
      setError("Please enter your password :(");
      return;
    }

    setError("");
    //Login API call
    try{
      const response = await axiosInstance.post("/login", {
        email:email,
        password: password,
      });

      //Handle successful login response

      if (response.data && response.data.accessToken) {
        localStorage.setItem("token",response.data.accessToken);
        navigate("/dashboard");
      }
    } catch (error) {
      console.log(error);
      if (
      error.response && 
      error.response.data &&
      error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError("An unexpected error occured , Please try again :(");
      }
    }
    


    
  };

  return (
    <div className="min-h-screen bg-cream overflow-hidden relative">
      {/* soft decorative blobs */}
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-petal/50 blur-3xl"></div>
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-plum/20 blur-3xl"></div>

      <div className="relative container min-h-screen flex items-center justify-center gap-8 px-6 md:px-20 mx-auto">
        {/* Left: image with text at the bottom right */}
        <div className="hidden md:flex md:w-1/2 h-[80vh] rounded-3xl overflow-hidden relative bg-[url('/loginImage.png')] bg-cover bg-center bg-no-repeat shadow-xl shadow-plum/20">
          <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-plum/20 to-transparent"></div>
          <div className="relative z-10 flex w-full items-end justify-end p-10">
            <div className="text-right text-white">
              <h4 className="font-display text-4xl font-semibold leading-tight">
                Capture Your <br /> Journeys
              </h4>
              <p className="text-sm mt-3 max-w-xs ml-auto text-white/85">
                Record your travel experiences and memories in your personal travel journal
              </p>
            </div>
          </div>
        </div>

        {/* Right: form card */}
        <div className="w-full md:w-1/2 max-w-md bg-white/80 backdrop-blur p-10 rounded-3xl shadow-xl shadow-plum/10 border border-petal/60">
          <form onSubmit={handleLogin} noValidate>
            <h4 className="font-display text-3xl font-semibold text-ink mb-2">Welcome back</h4>
            <p className="text-sm text-ink/60 mb-8">Log in to continue your journey</p>

            <input
              type="email"
              placeholder="Email"
              className="input-box"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <PasswordInput
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />

            {error && (
              <p className="error-msg">
                <FaCircleExclamation />
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary">LOGIN</button>

            <p className="text-xs text-center text-ink/50 my-3">or</p>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/signup")}
            >
              CREATE ACCOUNT
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;