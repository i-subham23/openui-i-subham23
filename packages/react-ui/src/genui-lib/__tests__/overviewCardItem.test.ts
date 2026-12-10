import { createParser } from "@openuidev/react-lang";
import { describe, expect, it } from "vitest";
import { openuiChatLibrary } from "../openuiChatLibrary";

const spec = openuiChatLibrary.toSpec();
const schema = openuiChatLibrary.toJSONSchema();
const top = 'IconText(Icon("cpu"), "info", "m", "Total Tokens")';
const bottom = 'MetricIndicatorInline("42")';

function parseItem(args: string) {
  return createParser(schema, "OverviewCardItem").parse(`root = OverviewCardItem(${args})`);
}

describe("OverviewCardItem positional arguments", () => {
  it("advertises the required top before optional bottom and id", () => {
    expect(spec.components["OverviewCardItem"]?.signature).toBe(
      "OverviewCardItem(top: IconText | ImageText | Text, bottom?: MetricIndicatorInline, id?: string)",
    );
  });

  it("parses a top and bottom without an id placeholder", () => {
    const result = parseItem(`${top}, ${bottom}`);

    expect(result.meta.errors).toEqual([]);
    expect(result.root?.props).toMatchObject({
      top: { typeName: "IconText", props: { title: "Total Tokens" } },
      bottom: { typeName: "MetricIndicatorInline", props: { value: "42" } },
    });
    expect(result.root?.props["id"]).toBeUndefined();
  });

  it("parses an explicit id in the third position", () => {
    const result = parseItem(`${top}, ${bottom}, "total-tokens"`);

    expect(result.meta.errors).toEqual([]);
    expect(result.root?.props["id"]).toBe("total-tokens");
  });

  it("allows both optional arguments to be omitted", () => {
    const result = parseItem(top);

    expect(result.meta.errors).toEqual([]);
    expect(result.root?.props["top"]).toMatchObject({ typeName: "IconText" });
    expect(result.root?.props["bottom"]).toBeUndefined();
    expect(result.root?.props["id"]).toBeUndefined();
  });

  it("reports an error if top is missing", () => {
    expect(parseItem("").meta.errors).toContainEqual(
      expect.objectContaining({ code: "missing-required", path: "/top" }),
    );
  });
});
