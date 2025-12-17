import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

//Class to use for className manipulation in React components.
export default function classNames(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}