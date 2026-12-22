
import React, { useEffect, useRef, useState } from "react";
import axiosinstance from "../../utils/axiosinstance";

const MAX_IMAGES = 10;

const AddEditTravelStory = ({
  storyInfo,
  type,
  onClose,
  getAllTravelStories,
}) => {
  const scrollContainerRef = useRef(null);
  const galleryRef = useRef(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [visitedLocation, setVisitedLocation] = useState("");
  const [visitedDate, setVisitedDate] = useState("");

  // Multiple images
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // Other states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Format date
  const formatDate = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fill form when adding or editing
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

      // Support old and new database records
      const savedImages = storyInfo.imageUrls?.length
        ? storyInfo.imageUrls
        : storyInfo.imageUrl
        ? [storyInfo.imageUrl]
        : [];

      setExistingImages(savedImages);
    } else {
      setTitle("");
      setStory("");
      setVisitedLocation("");
      setVisitedDate("");
      setExistingImages([]);
    }

    setNewImages([]);
    setError("");
    setScrollProgress(0);
  }, [type, storyInfo]);

  // Create previews for newly selected images
  useEffect(() => {
    const previews = newImages.map((file) =>
      URL.createObjectURL(file)
    );

    setImagePreviews(previews);

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newImages]);

  // Select multiple images
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;

    const remainingSlots =
      MAX_IMAGES - existingImages.length - newImages.length;

    if (remainingSlots <= 0) {
      setError("You can upload a maximum of 10 photos.");
      e.target.value = "";
      return;
    }

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== selectedFiles.length) {
      setError("Please select image files only.");
      e.target.value = "";
      return;
    }

    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (filesToAdd.length < selectedFiles.length) {
      setError("You can upload a maximum of 10 photos.");
    } else {
      setError("");
    }

    setNewImages((prev) => [...prev, ...filesToAdd]);

    // Allows selecting the same file again if needed
    e.target.value = "";
  };

  // Remove an existing image
  const removeExistingImage = (index) => {
    setExistingImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Remove a newly selected image
  const removeNewImage = (index) => {
    setNewImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Scroll gallery left or right
  const scrollGallery = (direction) => {
    if (!galleryRef.current) return;

    galleryRef.current.scrollBy({
      left: direction * 250,
      behavior: "smooth",
    });
  };

  // Update vertical form scroll progress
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

  // Upload new images
  const uploadImages = async () => {
    if (!newImages.length) return [];

    const formData = new FormData();

    newImages.forEach((file) => {
      formData.append("images", file);
    });

    const uploadResponse = await axiosinstance.post(
      "/image-upload",
      formData
    );

    return uploadResponse.data.imageUrls || [];
  };

  // Add or edit travel story
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !title.trim() ||
      !story.trim() ||
      !visitedDate ||
      !visitedLocation.trim()
    ) {
      setError("Please fill in all the required fields.");
      return;
    }

    const totalImages = existingImages.length + newImages.length;

    if (totalImages === 0) {
      setError("Please select at least one travel photo.");
      return;
    }

    if (totalImages > MAX_IMAGES) {
      setError("You can upload a maximum of 10 photos.");
      return;
    }

    setLoading(true);

    try {
      // Upload newly selected images
      const uploadedImages = await uploadImages();

      // Combine old and newly uploaded image URLs
      const imageUrls = [
        ...existingImages,
        ...uploadedImages,
      ];

      if (imageUrls.length === 0) {
        setError("Please select at least one travel photo.");
        return;
      }

      const storyData = {
        title: title.trim(),
        story: story.trim(),

        visitedLocation: visitedLocation
          .split(",")
          .map((location) => location.trim())
          .filter(Boolean),

        visitedDate,
        imageUrls,
      };

      let response;

      if (type === "edit") {
        response = await axiosinstance.post(
          `/edit-travel-story/${storyInfo._id}`,
          storyData
        );
      } else {
        response = await axiosinstance.post(
          "/add-travel-story",
          storyData
        );
      }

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

  const totalSelected = existingImages.length + newImages.length;

  return (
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

          {/* Multiple Images */}
          <div>
            <label className="mb-2 block font-semibold text-[#343044]">
              Travel Photos *
            </label>

            <p className="mb-3 text-xs text-[#A77C9B]">
              Add up to 10 beautiful memories from your trip 💗
            </p>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CBD9] bg-white p-6 transition hover:bg-[#F9F2F7]">
              <span className="text-4xl">📸</span>

              <p className="mt-2 font-medium text-[#806080]">
                Click to upload your travel photos
              </p>

              <p className="mt-1 text-xs text-[#A77C9B]">
                You can select multiple images
              </p>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {/* Image count */}
            <p className="mt-3 text-sm font-medium text-[#806080]">
              {totalSelected} / 10 photos selected
            </p>

            {/* Horizontal scrollable gallery */}
            {totalSelected > 0 && (
              <div className="mt-4">

                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#806080]">
                    Your travel memories 💗
                  </p>

                  <p className="text-xs text-[#A77C9B]">
                    Browse your photos
                  </p>
                </div>

                <div className="flex min-w-0 items-center gap-2">

                  {/* Left arrow */}
                  <button
                    type="button"
                    onClick={() => scrollGallery(-1)}
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#F0E7EF] text-xl text-[#806080] shadow-sm transition hover:bg-[#D8CBD9]"
                    aria-label="Scroll photos left"
                  >
                    &#8592;
                  </button>

                  {/* Gallery */}
                  <div
                    ref={galleryRef}
                    className="flex min-w-0 flex-1 flex-nowrap gap-4 overflow-x-scroll overflow-y-hidden scroll-smooth pb-3"
                    style={{
                      scrollbarWidth: "thin",
                      scrollbarColor: "#A77C9B #F0E7EF",
                    }}
                  >

                    {/* Existing images */}
                    {existingImages.map((imageUrl, index) => (
                      <div
                        key={`existing-${index}`}
                        className="relative h-44 w-56 flex-shrink-0 overflow-hidden rounded-2xl shadow-md"
                      >
                        <img
                          src={imageUrl}
                          alt={`Travel photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-xl text-red-500 shadow-md transition hover:bg-red-500 hover:text-white"
                          aria-label="Remove photo"
                        >
                          &times;
                        </button>

                        <span className="absolute bottom-2 left-2 rounded-lg bg-white/90 px-3 py-1 text-xs font-medium text-[#806080]">
                          Saved photo
                        </span>
                      </div>
                    ))}

                    {/* New images */}
                    {newImages.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="relative h-44 w-56 flex-shrink-0 overflow-hidden rounded-2xl shadow-md"
                      >
                        <img
                          src={imagePreviews[index]}
                          alt={`New travel photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-xl text-red-500 shadow-md transition hover:bg-red-500 hover:text-white"
                          aria-label="Remove photo"
                        >
                          &times;
                        </button>

                        <span className="absolute bottom-2 left-2 rounded-lg bg-white/90 px-3 py-1 text-xs font-medium text-[#806080]">
                          New photo
                        </span>
                      </div>
                    ))}

                  </div>

                  {/* Right arrow */}
                  <button
                    type="button"
                    onClick={() => scrollGallery(1)}
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#F0E7EF] text-xl text-[#806080] shadow-sm transition hover:bg-[#D8CBD9]"
                    aria-label="Scroll photos right"
                  >
                    &#8594;
                  </button>

                </div>
              </div>
            )}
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

          {/* Error */}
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
              disabled={loading}
              className="rounded-xl border border-[#D8CBD9] px-6 py-3 font-semibold text-[#806080] transition hover:bg-[#F0E7EF] disabled:opacity-60"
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
