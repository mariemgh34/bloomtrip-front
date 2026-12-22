import { useNavigate } from "react-router-dom";

const getInitials = (name) => {
  if (!name) return "";
  const words = name.trim().split(" ");
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
};

const ProfileInfo = ({ userInfo }) => {
  
  const navigate = useNavigate();
  console.log("userInfo in ProfileInfo:", userInfo);

  const onLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (!userInfo) return null; // nothing to show until the user is loaded

  return (
    userInfo && (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-plum text-white font-medium">
        {getInitials(userInfo.fullName)}
      </div>
      <div>
        <p className="text-sm font-medium text-ink">{userInfo.fullName}</p>
        <button
          onClick={onLogout}
          className="text-xs text-plum underline cursor-pointer"
        >
          Logout
        </button>
      </div>
    </div>
    )
  );
};

export default ProfileInfo;