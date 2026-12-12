import { createCn } from "cn/config";

/**
 * Class-name merging that knows our type scale (app/globals.css). Without this,
 * `text-caption text-muted-foreground` reads as two colours and one is dropped.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h1", "h2", "h3", "body", "small", "caption"] },
      ],
    },
  },
});
