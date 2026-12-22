
import { FaHeart } from "react-icons/fa6";
import { GrMapLocation } from "react-icons/gr";
import moment from "moment/moment";

const TravelStoryCard = ({
  imageUrl,
  title,
  date,
  story,
  visitedLocation,
  isFavourite,
  onFavouriteClick,
  onClick,
}) => {
  return (
    <div className="group bg-[#FFF9F5] border border-[#E8DCE7] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-[#A77C9B]/15 hover:-translate-y-2 transition-all duration-500">

      {/* Travel story image */}
      <div className="relative overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          onClick={onClick}
          className="w-full h-64 object-cover cursor-pointer group-hover:scale-110 transition-transform duration-700"
        />

        {/* Image overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#343044]/30 to-transparent pointer-events-none" />

        {/* Favourite button */}
        <button
          type="button"
          aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={!!isFavourite}
          onClick={(e) => {
            e.stopPropagation();
            onFavouriteClick?.();
          }}
          className={`absolute top-4 right-4 w-11 h-11 flex items-center justify-center rounded-full backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 active:scale-90 ${
            isFavourite
              ? "bg-[#A77C9B] text-white"
              : "bg-[#FFF9F5]/90 text-[#A77C9B] hover:bg-[#A77C9B] hover:text-white"
          }`}
        >
          <FaHeart className="text-lg" />
        </button>

        {/* Date badge */}
        <div className="absolute bottom-4 left-4 bg-[#FFF9F5]/90 backdrop-blur-md px-4 py-2 rounded-full">
          <span className="text-xs font-semibold text-[#806080]">
            {date ? moment(date).format("Do MMM YYYY") : "Date unknown"}
          </span>
        </div>
      </div>

      {/* Story content */}
      <div className="p-6">

        {/* Story title */}
        <h2
          onClick={onClick}
          className="text-xl font-bold text-[#343044] cursor-pointer hover:text-[#A77C9B] transition-colors duration-300"
        >
          {title}
        </h2>

        {/* Visited location */}
        <div className="flex items-center gap-2 mt-3">
          <div className="w-8 h-8 rounded-full bg-[#F0E7F0] flex items-center justify-center">
            <GrMapLocation className="text-[#A77C9B]" />
          </div>

          <span className="text-sm font-medium text-[#8B718C]">
            {Array.isArray(visitedLocation)
              ? visitedLocation.join(", ")
              : visitedLocation}
          </span>
        </div>

        {/* Decorative divider */}
        <div className="border-t border-[#E8DCE7] my-4" />

        {/* Story description */}
        <p className="text-sm text-[#746D79] leading-7 line-clamp-3">
          {story}
        </p>

        {/* Read more */}
        <button
          type="button"
          onClick={onClick}
          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#A77C9B] hover:text-[#806080] hover:gap-3 transition-all duration-300"
        >
          Read story
          <span>→</span>
        </button>

      </div>
    </div>
  );
};

export default TravelStoryCard;
