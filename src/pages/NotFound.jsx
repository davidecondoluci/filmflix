import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
    <p className="text-8xl font-black text-purple">404</p>
    <h1 className="mt-4 text-2xl font-bold">This scene was cut</h1>
    <p className="mt-2 text-gray">
      The page you are looking for doesn&apos;t exist.
    </p>
    <Link
      to="/"
      className="mt-8 rounded-full bg-purple px-6 py-3 font-medium text-white transition hover:bg-purple/90"
    >
      Back to Discover
    </Link>
  </div>
);

export default NotFound;
