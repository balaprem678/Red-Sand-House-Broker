export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-sm text-slate-500">
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
          <p>© {new Date().getFullYear()} RealNest. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <a href="/" className="hover:text-slate-900">Home</a>
            <a href="/listings" className="hover:text-slate-900">Listings</a>
            <a href="/post-property" className="hover:text-slate-900">Post Property</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
