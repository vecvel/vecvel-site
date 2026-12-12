const NotFound = () => {
  return (
    <div className="frame-surface flex min-h-dvh items-center justify-center p-6">
      <div className="tone-card hero-tone w-full max-w-md rounded-xl px-8 py-12 text-center">
        <h1 className="mb-3 text-5xl font-extrabold font-display">404</h1>
        <p className="tone-sub mb-6 text-lg">Oops! Page not found</p>
        <a
          href="/"
          className="tone-button inline-flex h-10 items-center rounded-sm px-5 text-sm font-semibold"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
