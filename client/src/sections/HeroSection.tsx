import {
  CheckIcon,
  ChevronRightIcon,
  ImagePlus,
  VideoIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import TiltedImage from "../components/TiltImage";

export default function HeroSection() {
  const navigate = useNavigate();
  const specialFeatures = [
    "Super simple to use",
    "No design skills needed",
    "Three aspect ratios",
    "Eight colour palettes",
  ];

  return (
    <div className="relative flex flex-col items-center justify-center px-4 md:px-16 lg:px-24 xl:px-32">
      <div className="absolute top-30 -z-10 left-1/2 -translate-x-1/2 size-72 bg-blue-600 blur-[300px]"></div>
      <motion.a
        href="/community"
        className="group flex items-center gap-2 rounded-full p-1 pr-3 mt-32 text-blue-100 bg-blue-200/15"
        initial={{ y: -20, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{
          delay: 0.2,
          type: "spring",
          stiffness: 320,
          damping: 70,
          mass: 1,
        }}
      >
        <span className="bg-blue-800 text-white text-xs px-3.5 py-1 rounded-full">
          DEMO
        </span>
        <p className="flex items-center gap-1">
          <span>Explore sample thumbnails</span>
          <ChevronRightIcon
            size={16}
            className="group-hover:translate-x-1     transition duration-300"
          />
        </p>
      </motion.a>
      <motion.h1
        className="text-4xl/13 md:text-6xl/22 font-medium max-w-3xl text-center text-white"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 240, damping: 70, mass: 1 }}
      >
        Turn your ideas into stunning YouTube{" "}
        <span className="move-gradient px-3 rounded-xl inline-block">
          thumbnails.
        </span>
      </motion.h1>
      <motion.p
        className="text-base text-center text-slate-200 max-w-lg mt-6"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{
          delay: 0.2,
          type: "spring",
          stiffness: 320,
          damping: 70,
          mass: 1,
        }}
      >
        Create professional YouTube thumbnails with the power of generative AI.
      </motion.p>
      <motion.div
        className="flex flex-wrap justify-center items-center gap-4 mt-8"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 320, damping: 70, mass: 1 }}
      >
        <button
          onClick={() => navigate("/generate")}
          className="group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full px-7 h-11"
        >
          <ImagePlus className="group-hover:scale-105 overflow-hidden transition-all duration-200" />{" "}
          Explore Generator
        </button>
        <button
          onClick={() => navigate("/community")}
          className="flex items-center gap-2 border border-blue-900 hover:bg-blue-950/50 transition rounded-full px-6 h-11"
        >
          <VideoIcon strokeWidth={1} />
          <span>Sample Thumbnails</span>
        </button>
      </motion.div>

      <div className="flex flex-wrap justify-center items-center gap-4 md:gap-14 mt-12">
        {specialFeatures.map((feature, index) => (
          <motion.p
            className="flex items-center gap-2"
            key={index}
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.2, duration: 0.3 }}
          >
            <CheckIcon className="size-5 text-blue-600" />
            <span className="text-slate-400">{feature}</span>
          </motion.p>
        ))}
      </div>
      <TiltedImage />
    </div>
  );
}
