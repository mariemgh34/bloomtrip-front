
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import TravelStoryCard from "../../components/Cards/TravelStoryCard";
import axiosinstance from "../../utils/axiosinstance";
import { MdAdd } from "react-icons/md";
import { FaEdit, FaTrash } from "react-icons/fa";
import Modal from "react-modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AddEditTravelStory from "./AddEditTravelStory";

const Home = () => {
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState(null);
  const [allStories, setAllStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStory, setSelectedStory] = useState(null);

  // Selected image in the story details popup
  const [detailImageIndex, setDetailImageIndex] = useState(0);

  // Search by title
  const [searchQuery, setSearchQuery] = useState("");

  // Filter by date
  const [selectedDate, setSelectedDate] = useState("");

  // Add / Edit modal state
  const [openAddEditModal, setOpenAddEditModal] = useState({
    isShown: false,
    type: "add",
    data: null,
  });

  // Close Add / Edit modal
  const handleCloseModal = () => {
    setOpenAddEditModal({
      isShown: false,
      type: "add",
      data: null,
    });
  };

  // Open Add Story modal
  const handleAddStory = () => {
    setOpenAddEditModal({
      isShown: true,
      type: "add",
      data: null,
    });
  };

  // Open Edit Story modal
  const handleEdit = (storyData) => {
    setSelectedStory(null);

    setOpenAddEditModal({
      isShown: true,
      type: "edit",
      data: storyData,
    });
  };

  // Get user information
  const getUserInfo = async () => {
    try {
      const response = await axiosinstance.get("/get-user");

      if (response.data && response.data.user) {
        setUserInfo(response.data.user);
      }
    } catch (error) {
      console.log("Error getting user:", error);

      if (error.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
    }
  };

  // Get all travel stories
  const getAllTravelStories = async () => {
    try {
      const response = await axiosinstance.get(
        "/get-all-travel-stories"
      );

      if (response.data && response.data.stories) {
        setAllStories(response.data.stories);
      } else {
        setAllStories([]);
      }
    } catch (error) {
      console.log(
        "Error getting stories:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // Update favourite status
  const updateIsFavourite = async (storyData) => {
    const storyId = storyData._id;
    const newFavouriteStatus = !storyData.isFavourite;

    try {
      const response = await axiosinstance.put(
        `/update-is-favourite/${storyId}`,
        {
          isFavourite: newFavouriteStatus,
        }
      );

      if (response.data && response.data.error === false) {
        toast.success(
          newFavouriteStatus
            ? "Added to your favourites! 💗"
            : "Removed from favourites! 🌷"
        );

        await getAllTravelStories();
      } else {
        toast.error("Oops! Something went wrong 🥺");
      }
    } catch (error) {
      console.log(
        "Error updating favourite:",
        error.response?.data || error.message
      );

      toast.error("Couldn't update your favourite. Try again! 💕");
    }
  };

  // Open detailed travel story
  const handleViewStory = (storyData) => {
    setDetailImageIndex(0);
    setSelectedStory(storyData);
  };

  // Delete travel story
  const handleDeleteStory = async () => {
    if (!selectedStory) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this travel memory? 💔"
    );

    if (!confirmDelete) return;

    try {
      const response = await axiosinstance.delete(
        `/delete-travel-story/${selectedStory._id}`
      );

      if (response.data && response.data.error === false) {
        setAllStories((previousStories) =>
          previousStories.filter(
            (story) => story._id !== selectedStory._id
          )
        );

        setSelectedStory(null);
        toast.success("Your travel story was deleted! 🌸");
      } else {
        toast.error("Couldn't delete this story. Please try again.");
      }
    } catch (error) {
      console.log(
        "Error deleting story:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.message ||
          "Something went wrong while deleting your story."
      );
    }
  };

  // Display favourite stories first
  const sortedStories = [...allStories].sort(
    (a, b) =>
      Number(Boolean(b.isFavourite)) -
      Number(Boolean(a.isFavourite))
  );

  // Filter stories by title AND date
  const filteredStories = sortedStories.filter((item) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesTitle =
      !query || item.title?.toLowerCase().includes(query);

    let matchesDate = true;

    if (selectedDate) {
      if (!item.visitedDate) {
        matchesDate = false;
      } else {
        const storyDate = new Date(item.visitedDate);

        if (!Number.isNaN(storyDate.getTime())) {
          const formattedStoryDate = [
            storyDate.getFullYear(),
            String(storyDate.getMonth() + 1).padStart(2, "0"),
            String(storyDate.getDate()).padStart(2, "0"),
          ].join("-");

          matchesDate = formattedStoryDate === selectedDate;
        } else {
          matchesDate = false;
        }
      }
    }

    return matchesTitle && matchesDate;
  });

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedDate("");
  };

  // Load data when component mounts
  useEffect(() => {
    getUserInfo();
    getAllTravelStories();
  }, []);

  // Support both new imageUrls arrays and older imageUrl strings
  const selectedStoryImages = selectedStory
    ? selectedStory.imageUrls?.length
      ? selectedStory.imageUrls
      : selectedStory.imageUrl
      ? [selectedStory.imageUrl]
      : []
    : [];

  return (
    <>
      {/* Navbar */}
      <Navbar
        userInfo={userInfo}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <div className="min-h-screen bg-[#FFF8F5]">
        <div className="container mx-auto px-4 py-8 sm:px-6">

          {/* Welcome section */}
          <div className="mb-9 text-center">
            <p className="mb-2 text-sm font-medium text-[#A77C9B]">
              ✨ YOUR LITTLE TRAVEL DIARY ✨
            </p>

            <h1 className="text-3xl font-bold text-[#343044] sm:text-4xl">
              Hello, {userInfo?.fullName || "Traveler"}! 🌷
            </h1>

            <p className="mt-3 text-sm text-[#8B718C] sm:text-base">
              Every journey tells a story. Let's keep your beautiful
              memories alive! 💕
            </p>
          </div>

          {/* Stories heading */}
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#343044] sm:text-2xl">
                My Travel Memories 📸
              </h2>

              <p className="mt-1 text-xs text-[#A77C9B] sm:text-sm">
                All your favourite little adventures in one place ♡
              </p>
            </div>

            <div className="hidden items-center justify-center rounded-full bg-[#F0E5EF] px-4 py-2 sm:flex">
              <span className="text-sm font-medium text-[#8B718C]">
                {filteredStories.length} memories 💗
              </span>
            </div>
          </div>

          {/* Date filter */}
          <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-[#E8DCE7] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h3 className="font-semibold text-[#343044]">
                Find a special memory 🌷
              </h3>

              <p className="mt-1 text-xs text-[#A99AA8]">
                Choose the date you visited a place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-full border border-[#EADCE8] bg-[#FFF8F5] px-4 py-2.5 text-sm text-[#806080] outline-none transition focus:border-[#A77C9B] focus:ring-2 focus:ring-[#D8B8D2]"
              />

              {(selectedDate || searchQuery) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-full bg-[#F0E5EF] px-4 py-2.5 text-sm font-semibold text-[#806080] transition hover:bg-[#E8DCE7]"
                >
                  Clear filters ✕
                </button>
              )}
            </div>
          </div>

          {/* Loading and stories */}
          {loading ? (
            <div className="py-16 text-center">
              <p className="text-lg text-[#A77C9B]">
                Loading your memories... 🌸
              </p>
            </div>
          ) : allStories.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DCE7] bg-white py-16 text-center">
              <p className="mb-3 text-4xl">🌍</p>

              <h3 className="text-lg font-semibold text-[#343044]">
                Your diary is waiting!
              </h3>

              <p className="mt-2 text-sm text-[#8B718C]">
                Start adding your beautiful travel memories. 💕
              </p>

              <button
                onClick={handleAddStory}
                className="mt-5 rounded-full bg-gradient-to-r from-[#A77C9B] to-[#806080] px-6 py-3 font-semibold text-white shadow-md transition hover:scale-105"
              >
                Add your first story ✨
              </button>
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DCE7] bg-white py-16 text-center">
              <p className="mb-3 text-4xl">🔎</p>

              <h3 className="text-lg font-semibold text-[#343044]">
                No stories found
              </h3>

              <p className="mt-2 text-sm text-[#8B718C]">
                Try another title or choose a different date.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[#F0E5EF] px-6 py-2 font-semibold text-[#806080] transition hover:bg-[#E8DCE7]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {filteredStories.map((item) => (
                <TravelStoryCard
                  key={item._id}
                  imageUrls={item.imageUrls}
                  imageUrl={item.imageUrl}
                  title={item.title}
                  story={item.story}
                  date={item.visitedDate}
                  visitedLocation={item.visitedLocation}
                  isFavourite={item.isFavourite}
                  onClick={() => handleViewStory(item)}
                  onFavouriteClick={() =>
                    updateIsFavourite(item)
                  }
                />
              ))}

            </div>
          )}

          {/* Footer */}
          {!loading && allStories.length > 0 && (
            <div className="mt-12 pb-5 text-center">
              <p className="text-sm text-[#A77C9B]">
                Made with love, memories & a little wanderlust ♡ ✈️
              </p>
            </div>
          )}

        </div>
      </div>

      {/* Add / Edit Story Modal */}
      <Modal
        isOpen={openAddEditModal.isShown}
        onRequestClose={handleCloseModal}
        shouldCloseOnOverlayClick={false}
        shouldCloseOnEsc={true}
        style={{
          overlay: {
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(52, 48, 68, 0.45)",
            zIndex: 9999,
            backdropFilter: "blur(4px)",
          },
          content: {
            position: "fixed",
            top: "50%",
            left: "50%",
            right: "auto",
            bottom: "auto",
            transform: "translate(-50%, -50%)",
            width: "90%",
            maxWidth: "700px",
            maxHeight: "85vh",
            padding: 0,
            border: "none",
            background: "transparent",
            overflowY: "auto",
            overflowX: "hidden",
            borderRadius: "16px",
            outline: "none",
            margin: 0,
          },
        }}
        ariaHideApp={false}
      >
        <AddEditTravelStory
          type={openAddEditModal.type}
          storyInfo={openAddEditModal.data}
          onClose={handleCloseModal}
          getAllTravelStories={getAllTravelStories}
        />
      </Modal>

      {/* Add Story Floating Button */}
      <button
        type="button"
        aria-label="Add a new travel story"
        onClick={handleAddStory}
        className="fixed bottom-8 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80 bg-gradient-to-br from-[#A77C9B] to-[#806080] shadow-lg shadow-[#A77C9B]/30 transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-[#A77C9B]/40 active:scale-95"
      >
        <MdAdd className="text-[32px] text-white" />
      </button>

      {/* Travel Story Details Popup */}
      <Modal
        isOpen={!!selectedStory}
        onRequestClose={() => setSelectedStory(null)}
        style={{
          overlay: {
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(52, 48, 68, 0.55)",
            backdropFilter: "blur(5px)",
            zIndex: 10000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          },
          content: {
            position: "relative",
            inset: "auto",
            width: "100%",
            maxWidth: "700px",
            maxHeight: "90vh",
            padding: 0,
            border: "none",
            borderRadius: "24px",
            overflowY: "auto",
            overflowX: "hidden",
            background: "#FFF9F5",
            outline: "none",
            margin: "auto",
          },
        }}
        ariaHideApp={false}
      >
        {selectedStory && (
          <div className="overflow-hidden rounded-3xl bg-[#FFF9F5] shadow-2xl">

            {/* Multiple images gallery */}
            <div className="relative">
              {selectedStoryImages.length > 0 ? (
                <img
                  src={selectedStoryImages[detailImageIndex]}
                  alt={`${selectedStory.title} - Photo ${detailImageIndex + 1}`}
                  className="h-64 w-full object-cover sm:h-80"
                  onError={(e) => {
                    console.error("Popup image failed to load:", e.target.src);
                  }}
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center bg-[#F0E5EF] text-[#806080] sm:h-80">
                  No images available 🌸
                </div>
              )}

              {/* Previous image */}
              {selectedStoryImages.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDetailImageIndex((prev) =>
                      prev === 0
                        ? selectedStoryImages.length - 1
                        : prev - 1
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-[#806080] shadow-md transition hover:scale-110"
                  aria-label="Previous image"
                >
                  ←
                </button>
              )}

              {/* Next image */}
              {selectedStoryImages.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDetailImageIndex(
                      (prev) =>
                        (prev + 1) % selectedStoryImages.length
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-[#806080] shadow-md transition hover:scale-110"
                  aria-label="Next image"
                >
                  →
                </button>
              )}

              {/* Image counter */}
              {selectedStoryImages.length > 1 && (
                <div className="absolute bottom-4 right-4 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
                  {detailImageIndex + 1} / {selectedStoryImages.length}
                </div>
              )}

              {/* Close button */}
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl text-[#806080] shadow-md transition hover:scale-110"
                aria-label="Close story"
              >
                &times;
              </button>

              <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-[#806080]">
                ✨ A beautiful memory
              </div>
            </div>

            {/* Story details */}
            <div className="p-6 sm:p-8">

              <h2 className="text-2xl font-bold text-[#343044] sm:text-3xl">
                {selectedStory.title}
              </h2>

              {/* Date and location */}
              <div className="mt-4 flex flex-wrap gap-3">

                <span className="rounded-full bg-[#F0E5EF] px-4 py-2 text-sm text-[#806080]">
                  📅{" "}
                  {selectedStory.visitedDate
                    ? new Date(
                        selectedStory.visitedDate
                      ).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "No date"}
                </span>

                <span className="rounded-full bg-[#F0E5EF] px-4 py-2 text-sm text-[#806080]">
                  📍{" "}
                  {Array.isArray(selectedStory.visitedLocation)
                    ? selectedStory.visitedLocation.join(", ")
                    : selectedStory.visitedLocation}
                </span>

              </div>

              {/* Full story */}
              <div className="mt-7">
                <h3 className="mb-3 text-lg font-semibold text-[#343044]">
                  My Travel Story 💕
                </h3>

                <p className="whitespace-pre-wrap text-base leading-8 text-[#746D79]">
                  {selectedStory.story}
                </p>
              </div>

              {/* Edit and Delete buttons */}
              <div className="mt-8 flex flex-col gap-3 border-t border-[#E8DCE7] pt-5 sm:flex-row">

                <button
                  type="button"
                  onClick={() => handleEdit(selectedStory)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A77C9B] to-[#806080] px-5 py-3 font-semibold text-white shadow-md transition hover:scale-[1.02]"
                >
                  <FaEdit />
                  Edit Story
                </button>

                <button
                  type="button"
                  onClick={handleDeleteStory}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-500 transition hover:bg-red-100"
                >
                  <FaTrash />
                  Delete Story
                </button>

              </div>

              <div className="mt-5 text-center">
                <p className="text-sm text-[#A77C9B]">
                  Every journey leaves a little sparkle in our hearts ♡ ✈️
                </p>
              </div>

            </div>
          </div>
        )}
      </Modal>

      {/* Toast notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </>
  );
};

export default Home;
