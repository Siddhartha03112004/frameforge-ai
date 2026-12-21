import { Link, useSearchParams } from "react-router-dom";
export default function YtPreview() {
  const [query] = useSearchParams();
  const url = query.get("thumbnail_url") || "";
  const valid =
    url.startsWith("https://res.cloudinary.com/") ||
    url.startsWith("/samples/");
  return (
    <main className="pt-32 px-5 max-w-4xl mx-auto">
      <p className="mb-6 text-slate-300">
        FrameForge AI &middot; Video card preview
      </p>
      {valid ? (
        <>
          <img
            className="w-full rounded-xl aspect-video object-cover"
            src={url}
            alt="Thumbnail"
          />
          <h1 className="font-bold text-xl my-4 break-words">
            {query.get("title")}
          </h1>
        </>
      ) : (
        <p>Preview unavailable</p>
      )}
      <Link to="/community" className="underline">
        View samples
      </Link>
    </main>
  );
}
