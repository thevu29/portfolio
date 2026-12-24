import Image from "next/image";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "./icons";
import { NavLink } from "./nav-link";

interface HeroBadgeProps {
  name: string;
  title: string;
  /** Square photo; the card still works without it. */
  avatar?: string;
  className?: string;
}

/**
 * A staff badge hanging on a lanyard from the top of the home hero: the
 * photo, the name and the title, linking to /about. It drops in on its strap
 * (.badge-drop in globals.css). Only the card takes the pointer.
 */
export function HeroBadge({ name, title, avatar, className }: HeroBadgeProps) {
  return (
    <div className={cn("badge-drop pointer-events-none w-44", className)}>
      {/* The strap: two bands running down to one point, then the clip. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="block h-[calc(5rem+13svh)] w-full"
      >
        <polygon points="58,0 70,0 55,100 47,100" className="fill-signal brightness-75" />
        <polygon points="30,0 42,0 53,100 45,100" className="fill-signal" />
      </svg>
      <span aria-hidden="true" className="mx-auto block h-3 w-4 bg-neutral-300" />
      <span
        aria-hidden="true"
        className="mx-auto -mb-2 block h-5 w-7 border-[3px] border-neutral-300"
      />

      <NavLink
        href="/about"
        aria-label={`About ${name}`}
        className="group/badge bg-foreground text-background pointer-events-auto block p-2 pt-4 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.7)] focus-visible:outline-offset-4"
      >
        {avatar && (
          <Image
            src={avatar}
            alt=""
            width={320}
            height={400}
            sizes="160px"
            className="aspect-[4/5] w-full object-cover"
          />
        )}
        <span className="flex items-end justify-between gap-2 px-1 pt-3 pb-1">
          <span className="min-w-0">
            <span className="font-heading block text-sm leading-tight font-extrabold tracking-tight uppercase">
              {name}
            </span>
            <span className="type-label mt-1.5 flex items-center gap-1.5 text-[0.625rem]">
              <span aria-hidden="true" className="bg-signal size-1.5 shrink-0" />
              {title}
            </span>
          </span>
          <ArrowUpRightIcon
            aria-hidden="true"
            className="shrink-0 transition-transform duration-300 group-hover/badge:translate-x-0.5 group-hover/badge:-translate-y-0.5 motion-reduce:transition-none"
          />
        </span>
      </NavLink>
    </div>
  );
}
