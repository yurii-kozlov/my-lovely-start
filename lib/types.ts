export type Star = {
  id: number;
  emoji: string;
  text: string;
  /** Horizontal position on the sky, % of width */
  x: number;
  /** Vertical position on the sky, % of height */
  y: number;
};

export type Finale = {
  title: string;
  text: string;
  /** Handwritten sign-off shown last, right-aligned under the text. */
  signature: string;
};

export type StarsPayload = {
  stars: Star[];
  finale: Finale;
  shootingStar: string;
};
