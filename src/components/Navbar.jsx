
import { useNavigate } from "react-router-dom";
import LOGO from "../assets/bloomTrip.png";
import Profileinfo from "./Cards/Profileinfo";

const Navbar = ({ userInfo, searchQuery, setSearchQuery }) => {
  const navigate = useNavigate();

  const onLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="bg-white/80 backdrop-blur flex flex-col md:flex-row items-center justify-between gap-4 px-6 py-3 border-b border-petal/60 sticky top-0 z-50">

      {/* Logo */}
      <img
        src={LOGO}
        alt="Bloom Trip"
        className="h-9 cursor-pointer"
        onClick={() => navigate("/")}
      />

      {/* Search Bar */}
      <div className="relative w-full md:w-1/3">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A77C9B]">
          🔍
        </span>

        <input
          type="text"
          placeholder="Search your travel stories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#FFF8F5] border border-[#EADCE8] text-[#343044] placeholder-[#A99AA8] outline-none focus:ring-2 focus:ring-[#D8B8D2] focus:border-transparent transition-all"
        />
      </div>

      {/* Profile and Logout */}
      <Profileinfo
        userInfo={userInfo}
        onLogout={onLogout}
      />

    </div>
  );
};

export default Navbar;
