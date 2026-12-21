import type { Achievement } from "@/data/achievements";

function ordinal(n: number) {
  return n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
}

export function formatResult(result: Achievement["result"]) {
  switch (result.type) {
    case "placement":
      return `${result.place}${ordinal(result.place)} Place`;
    case "runner-up":
      return `${result.position}${ordinal(result.position)} Runner-up`;
    case "status":
      return result.status
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("-");
    case "award":
      return result.label;
  }
}

/** Short tag for tight spaces, e.g. "01" for first place. */
export function shortResult(result: Achievement["result"]) {
  switch (result.type) {
    case "placement":
      return `P${result.place}`;
    case "runner-up":
      return `R${result.position}`;
    case "status":
      return result.status === "finalist"
        ? "FIN"
        : result.status === "semi-finalist"
          ? "SF"
          : "—";
    case "award":
      return "AWD";
  }
}

/** 0..1 weight used to size bars and markers. */
export function resultWeight(result: Achievement["result"]) {
  switch (result.type) {
    case "placement":
      return result.place === 1 ? 1 : result.place === 2 ? 0.82 : 0.7;
    case "runner-up":
      return result.position === 1 ? 0.76 : 0.64;
    case "award":
      return 0.58;
    case "status":
      return result.status === "finalist"
        ? 0.48
        : result.status === "semi-finalist"
          ? 0.4
          : 0.26;
  }
}

export function isGold(result: Achievement["result"]) {
  return result.type === "placement" && result.place === 1;
}
