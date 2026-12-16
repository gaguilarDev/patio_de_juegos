import { Playfair_Display } from "next/font/google";

const playfairDisplay = Playfair_Display({
  display: "swap",
  subsets: ["latin"],
});

export default function TextFooter2() {
  return (
    <div
      className={`mt-8 px-4 text-center text-2xl font-bold leading-tight text-amber-50 xl:mt-0 xl:p-0 xl:text-5xl xl:leading-tight ${playfairDisplay.className}`}
    >
      <p className="xl:absolute xl:bottom-5 xl:left-10 xl:-translate-y-1/2 xl:text-left">
        <span className="text-amber-200/70">Ordena</span>{" "}
        <br className="hidden xl:inline" />
        las palabras
      </p>
      <p className="xl:absolute xl:bottom-5 xl:right-10 xl:-translate-y-1/2 xl:text-right">
        para revelar <br className="hidden xl:inline" />
        <span className="text-amber-200/70">la sorpresa</span>
      </p>
    </div>
  );
}
