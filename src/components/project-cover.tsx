import Image from "next/image";
import type { Project } from "@/content/cv";
import { cn } from "@/lib/utils";

const MAX_STACK = 4;
/** Average advance of the display face's wide black capitals, in em. */
const LETTER_WIDTH_EM = 0.88;
/** How much of the cover's width the word may take, and its largest size, in cqw. */
const WORD_SPAN_CQW = 86;
const WORD_MAX_CQW = 24;

// Poster grounds, taken in turn so neighbouring covers differ.
const GROUNDS = [
  "bg-(--field-bright) text-white",
  "bg-foreground text-background",
  "bg-[color-mix(in_oklab,var(--field-bright)_22%,white)] text-background",
  "bg-(--field) text-white",
];

interface ProjectCoverProps {
  project: Project;
  /** Position in the project list: picks the ground. */
  index?: number;
  /** Aspect ratio (and any sizing) of the cover. */
  className?: string;
}

/**
 * Cover for project cards. Uses `project.image` (an illustrative photo, so
 * decorative) when provided; otherwise a
 * typographic poster (NDA work): a flat ground, the project's number set huge
 * and faint, the first word of the name spanning the bottom, a short stack line.
 */
export function ProjectCover({
  project,
  index = 0,
  className = "aspect-[4/5]",
}: ProjectCoverProps) {
  if (project.image) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={project.image}
          // Illustrative stock photo: the card's heading names the project.
          alt=""
          fill
          sizes="(min-width: 768px) 560px, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
    );
  }

  const stack = project.stack.slice(0, MAX_STACK).join(" / ");
  const [word] = project.name.split(" ");
  const wordSize = Math.min(WORD_MAX_CQW, WORD_SPAN_CQW / (word.length * LETTER_WIDTH_EM));

  return (
    <div
      aria-hidden="true"
      className={cn(
        "@container relative overflow-hidden",
        GROUNDS[index % GROUNDS.length],
        className,
      )}
    >
      <p className="type-display absolute right-[5cqw] bottom-[26cqw] text-[34cqw] opacity-15 transition-transform duration-700 ease-out group-hover:-translate-y-[3cqw] motion-reduce:transition-none">
        {String(index + 1).padStart(2, "0")}
      </p>
      <p className="type-label absolute top-[6cqw] left-[6cqw] max-w-[58%] leading-snug">{stack}</p>
      <p
        className="type-display absolute bottom-[6cqw] left-[6cqw] whitespace-nowrap"
        style={{ fontSize: `${wordSize}cqw` }}
      >
        {word}
      </p>
    </div>
  );
}
