import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[75vh] bg-[#05070b] flex flex-col items-center justify-center text-center px-6 pt-20">
      <h1 className="text-8xl font-extrabold tracking-tight text-[#3b82f6] leading-none">
        404
      </h1>
      <h2 className="text-2xl font-bold text-[#f4f7fc] mt-4 mb-2">
        Page Not Found
      </h2>
      <p className="text-[#94a3b8] max-w-md mb-8 text-sm">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <div className="flex gap-3 flex-wrap justify-center">
        <Link to="/" className="btn-primary">
          Go Home
        </Link>
        <Link to="/properties" className="btn-outline">
          Browse Properties
        </Link>
      </div>
    </div>
  )
}
