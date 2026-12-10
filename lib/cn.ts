import { createCn } from "cn/config";

// The default tables only know Tailwind's t-shirt sizes, so `text-ui` would be parsed
// as a text color: it would drop real color classes (and be dropped by them).
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["ui", "compact"] }],
    },
  },
});
