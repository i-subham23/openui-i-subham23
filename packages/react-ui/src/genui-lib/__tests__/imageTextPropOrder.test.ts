import { describe, expect, it } from "vitest";
import { openuiChatLibrary } from "../openuiChatLibrary";
import { openuiLibrary } from "../openuiLibrary";

describe("ImageText positional props", () => {
  it.each([
    ["chat library", openuiChatLibrary],
    ["legacy library", openuiLibrary],
  ])("lists the required src and title before optional props in the %s", (_, library) => {
    expect(library.toSpec().components.ImageText?.signature).toMatch(
      /^ImageText\(src: string, title: string, alt\?: string,/,
    );
  });
});
