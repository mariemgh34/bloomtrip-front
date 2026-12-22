
import { Link } from "react-router-dom";

const Welcome = () => {
  return (
    <div className="min-h-screen overflow-hidden bg-[#FFF9F5] text-[#343044]">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 md:px-16">
        <h1 className="text-2xl font-bold text-[#A77C9B]">
          🌷 Bloom Trip
        </h1>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-full px-5 py-2 font-semibold text-[#806080] transition hover:bg-[#F0E7EF]"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="rounded-full bg-[#A77C9B] px-5 py-2 font-semibold text-white shadow-md transition hover:bg-[#806080]"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-6 py-16 text-center md:py-24">

        <span className="rounded-full bg-[#F0E7EF] px-5 py-2 text-sm font-semibold text-[#806080]">
          ✨ Every journey tells a story
        </span>

        <h2 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Your adventures,
          <span className="text-[#A77C9B]"> beautifully remembered.</span>
        </h2>

        <p className="max-w-2xl text-lg leading-8 text-[#8B718C]">
          Welcome to Bloom Trip! A special place to capture your travel
          memories, share your adventures, and keep your favorite
          moments alive forever.
        </p>

        {/* Main Buttons */}
        <div className="mt-3 flex flex-col gap-4 sm:flex-row">
          <Link
            to="/signup"
            className="rounded-full bg-gradient-to-r from-[#A77C9B] to-[#806080] px-9 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
          >
            Create Your Account 🌸
          </Link>

          <Link
            to="/login"
            className="rounded-full border-2 border-[#D8CBD9] bg-white px-9 py-4 font-semibold text-[#806080] transition hover:bg-[#F0E7EF]"
          >
            Login to Bloom Trip
          </Link>
        </div>

        {/* Decorative Image */}
        <div className="mt-10 w-full max-w-4xl overflow-hidden rounded-[2rem] shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1600&q=85"
            alt="Beautiful travel destination"
            className="h-[280px] w-full object-cover md:h-[420px]"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-[#F8F0F5] px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-3 text-center text-3xl font-bold">
            Make every memory bloom 🌷
          </h2>

          <p className="mb-12 text-center text-[#8B718C]">
            Everything you need to keep your travel memories together.
          </p>

          <div className="grid gap-6 md:grid-cols-3">

            <div className="rounded-3xl bg-white p-8 text-center shadow-sm transition hover:-translate-y-2">
              <span className="text-4xl">📸</span>
              <h3 className="mt-4 text-xl font-bold">
                Save Your Memories
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#8B718C]">
                Create travel stories and upload photos from your adventures.
              </p>
            </div>

            <div className="rounded-3xl bg-white p-8 text-center shadow-sm transition hover:-translate-y-2">
              <span className="text-4xl">📍</span>
              <h3 className="mt-4 text-xl font-bold">
                Organize Your Trips
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#8B718C]">
                Keep track of the places you visited and the dates of your journeys.
              </p>
            </div>

            <div className="rounded-3xl bg-white p-8 text-center shadow-sm transition hover:-translate-y-2">
              <span className="text-4xl">💗</span>
              <h3 className="mt-4 text-xl font-bold">
                Favorite Your Stories
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#8B718C]">
                Save your favorite adventures and revisit special moments anytime.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 text-center text-sm text-[#8B718C]">
        Made with 💗 for every traveler. © 2026 Bloom Trip
      </footer>

    </div>
  );
};

export default Welcome;
