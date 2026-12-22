
import React, { useEffect, useRef, useState } from "react";
import axiosinstance from "../../utils/axiosinstance";

const AddEditTravelStory = ({
  storyInfo,
  type,
  onClose,
  getAllTravelStories,
}) => {
  const scrollContainerRef = useRef(null);
  const previousPreviewRef = useRef("");

  // Form fields
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [visitedLocation, setVisitedLocation] = useState("");
  const [visitedDate, setVisitedDate] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Other states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Format a date using local calendar values (avoids timezone shifts)
  const formatDate = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fill the form when adding or editing
  useEffect(() => {
    if (type === "edit" && storyInfo) {
      setTitle(storyInfo.title || "");
      setStory(storyInfo.story || "");

      setVisitedLocation(
        Array.isArray(storyInfo.visitedLocation)
          ? storyInfo.visitedLocation.join(", ")
          : storyInfo.visitedLocation || ""
      );

      setVisitedDate(formatDate(storyInfo.visitedDate));

      setImagePreview(storyInfo.imageUrl || "");
    } else {
      setTitle("");
      setStory("");
      setVisitedLocation("");
      setVisitedDate("");
      setImagePreview("");
    }

    setImage(null);
    setError("");
    setScrollProgress(0);
  }, [type, storyInfo]);

  // Clean up temporary image previews
  useEffect(() => {
    return () => {
      if (previousPreviewRef.current) {
        URL.revokeObjectURL(previousPreviewRef.current);
      }
    };
  }, []);

  // Select a new image
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (previousPreviewRef.current) {
      URL.revokeObjectURL(previousPreviewRef.current);
    }

    const previewUrl = URL.createObjectURL(selectedImage);

    previousPreviewRef.current = previewUrl;

    setImage(selectedImage);
    setImagePreview(previewUrl);
  };

  // Update scroll progress
  const handleScroll = () => {
    const element = scrollContainerRef.current;

    if (!element) return;

    const scrollableHeight =
      element.scrollHeight - element.clientHeight;

    const progress =
      scrollableHeight > 0
        ? (element.scrollTop / scrollableHeight) * 100
        : 0;

    setScrollProgress(progress);
  };

  // Add or edit a travel story
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate required fields
    if (
      !title.trim() ||
      !story.trim() ||
      !visitedDate ||
      !visitedLocation.trim()
    ) {
      setError("Please fill in all the required fields.");
      return;
    }

    setLoading(true);

    try {
      // Keep the existing image when editing
      let imageUrl = storyInfo?.imageUrl || "";

      // Upload a new image if selected
      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadResponse = await axiosinstance.post(
          "/image-upload",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        imageUrl = uploadResponse.data.imageUrl;
      }

      // Make sure an image exists
      if (!imageUrl) {
        setError("Please select a travel photo.");
        return;
      }

      // Prepare story data
      const storyData = {
        title: title.trim(),
        story: story.trim(),

        visitedLocation: visitedLocation
          .split(",")
          .map((location) => location.trim())
          .filter(Boolean),

        // Send the date directly as YYYY-MM-DD
        visitedDate: visitedDate,

        imageUrl: imageUrl,
      };

      let response;

      // Edit existing story
      if (type === "edit") {
        response = await axiosinstance.post(
          `/edit-travel-story/${storyInfo._id}`,
          storyData
        );
      } else {
        // Add new story
        response = await axiosinstance.post(
          "/add-travel-story",
          storyData
        );
      }

      // Check server response
      if (response.data && response.data.error === false) {
        await getAllTravelStories();
        onClose();
      } else {
        setError(
          response.data?.message || "Something went wrong."
        );
      }
    } catch (err) {
      console.log(
        "Story error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to save your story. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    // Home.jsx react-modal handles the overlay and centering
    <div className="w-full overflow-hidden rounded-3xl bg-[#FFF9F5] shadow-2xl">

      {/* Scrollable form */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="max-h-[85vh] overflow-y-auto pb-8"
      >

        {/* Header */}
        <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#E8DCE7] bg-[#FFF9F5]/95 px-6 py-5 backdrop-blur-md">

          <div>
            <h2 className="text-2xl font-bold text-[#343044]">
              {type === "edit"
                ? "Edit your story ✨"
                : "Add a new story 🌷"}
            </h2>

            <p className="mt-1 text-sm text-[#8B718C]">
              Every journey deserves to be remembered 💕
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0E7EF] text-xl text-[#806080] transition hover:bg-[#D8CBD9]"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {/* Title */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Story Title *
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your adventure a name..."
              className="w-full rounded-xl border border-[#E8DCE7] bg-white px-4 py-3 text-[#343044] outline-none transition focus:border-[#A77C9B] focus:ring-2 focus:ring-[#D8CBD9]/40"
            />
          </div>

          {/* Location */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Visited Location *
            </label>

            <input
              type="text"
              value={visitedLocation}
              onChange={(e) => setVisitedLocation(e.target.value)}
              placeholder="Paris, France, Rome..."
              className="w-full rounded-xl border border-[#E8DCE7] bg-white px-4 py-3 text-[#343044] outline-none transition focus:border-[#A77C9B] focus:ring-2 focus:ring-[#D8CBD9]/40"
            />

            <p className="mt-1 text-xs text-[#A77C9B]">
              Separate multiple locations with commas.
            </p>
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Visited Date *
            </label>

            <input
              type="date"
              value={visitedDate}
              onChange={(e) => setVisitedDate(e.target.value)}
              className="w-full rounded-xl border border-[#E8DCE7] bg-white px-4 py-3 text-[#343044] outline-none transition focus:border-[#A77C9B] focus:ring-2 focus:ring-[#D8CBD9]/40"
            />
          </div>

          {/* Image */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Travel Photo *
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CBD9] bg-white p-6 transition hover:bg-[#F9F2F7]">

              {imagePreview ? (
                <img
                  src={
                    imagePreview.startsWith("blob:")
                      ? imagePreview
                      : imagePreview.startsWith("http")
                      ? imagePreview
                      : `http://localhost:8000${imagePreview}`
                  }
                  alt="Travel preview"
                  className="max-h-64 w-full rounded-xl object-cover"
                />
              ) : (
                <>
                  <span className="text-4xl">📸</span>

                  <p className="mt-2 font-medium text-[#806080]">
                    Click to upload your travel photo
                  </p>

                  <p className="mt-1 text-xs text-[#A77C9B]">
                    Choose a beautiful memory
                  </p>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Story */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Your Travel Story *
            </label>

            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              rows="6"
              placeholder="Tell us about your adventure... 💗"
              className="w-full resize-none rounded-xl border border-[#E8DCE7] bg-white px-4 py-3 text-[#343044] outline-none transition focus:border-[#A77C9B] focus:ring-2 focus:ring-[#D8CBD9]/40"
            />
          </div>

          {/* Error message */}
          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D8CBD9] px-6 py-3 font-semibold text-[#806080] transition hover:bg-[#F0E7EF]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-[#A77C9B] to-[#806080] px-7 py-3 font-semibold text-white shadow-md shadow-[#A77C9B]/20 transition hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : type === "edit"
                ? "Save Changes 💗"
                : "Add My Story 🌷"}
            </button>

          </div>
        </form>
      </div>

      {/* Scroll progress */}
      <div className="border-t border-[#E8DCE7] bg-[#FFF9F5] px-5 py-3">

        <div className="relative h-2 w-full rounded-full bg-[#EEE9EE]">

          <div
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-[#D8CBD9] to-[#A77C9B] transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />

          <div
            className="absolute top-1/2 h-5 w-5 rounded-full border-[3px] border-white bg-[#D987AD] shadow-md transition-all duration-150"
            style={{
              left: `calc(${scrollProgress}% - 10px)`,
              transform: "translateY(-50%)",
            }}
          />

        </div>
      </div>
    </div>
  );
};

export default AddEditTravelStory;
