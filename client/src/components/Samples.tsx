import { useRef, useState } from "react";

const categories = [
  "Technology",
  "Programming",
  "Gaming",
  "Travel",
  "Education",
  "Fitness",
];
export default function Samples() {
  const modal = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState("");
  return (
    <section className="mb-20">
      <h1 className="text-3xl font-semibold">Sample Thumbnails</h1>
      <p className="my-4 text-slate-300">
        Six original demo designs. Select a thumbnail for a larger preview or
        download the 1280 &times; 720 PNG.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((name) => {
          const src = "/samples/" + name.toLowerCase() + ".png";
          return (
            <article
              key={name}
              className="rounded-2xl bg-white/6 overflow-hidden border border-white/10"
            >
              <button
                className="block w-full"
                onClick={() => {
                  setPreview(src);
                  modal.current?.showModal();
                }}
              >
                <img
                  src={src}
                  className="w-full aspect-video hover:brightness-110"
                  alt={"Preview " + name}
                />
              </button>
              <div className="flex justify-between p-4">
                {name}
                <a
                  className="text-blue-300 hover:underline"
                  href={src}
                  download
                >
                  Download &darr;
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <dialog
        ref={modal}
        className="m-auto w-[90vw] max-w-5xl rounded-xl bg-zinc-900 text-white backdrop:bg-black/85"
      >
        {preview && (
          <img
            src={preview}
            className="w-full max-h-[75vh] object-contain"
            alt="Sample thumbnail"
          />
        )}
        <div className="flex p-4 justify-between">
          <a download href={preview}>
            Download PNG
          </a>
          <button onClick={() => modal.current?.close()}>Close &times;</button>
        </div>
      </dialog>
    </section>
  );
}
