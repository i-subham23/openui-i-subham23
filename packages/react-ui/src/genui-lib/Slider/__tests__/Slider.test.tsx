// @vitest-environment jsdom
import { Renderer } from "@openuidev/react-lang";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openuiLibrary } from "../../openuiLibrary";

const onAction = vi.fn();
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  onAction.mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

function renderSlider(defaultValue: string, rules: string) {
  const response = `root = Form("filters", btns, [field])
field = FormControl("Price", Slider("price", "continuous", 0, 100, 10, ${defaultValue}, "Price", ${rules}))
btns = Buttons([Button("Submit", Action([@ToAssistant("Submit")]), "primary")])`;
  act(() =>
    root.render(<Renderer response={response} library={openuiLibrary} onAction={onAction} />),
  );
}

function moveThumb(index: number, key: "ArrowLeft" | "ArrowRight") {
  const thumb = container.querySelectorAll<HTMLElement>('[role="slider"]')[index]!;
  act(() => {
    thumb.focus();
    thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
  act(() => vi.advanceTimersByTime(200));
}

function submit() {
  act(() => container.querySelector("button")!.click());
}

describe("Slider form validation", () => {
  it("submits a committed single value with numeric and required rules", () => {
    renderSlider("[40]", "{numeric: true, required: true}");
    moveThumb(0, "ArrowRight");
    submit();

    expect(onAction).toHaveBeenCalledOnce();
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ formState: { filters: { price: { value: [50] } } } }),
    );
    expect(container.textContent).not.toContain("Must be a number");
  });

  it("rejects an upper thumb above the rule max on commit and submit, then clears the error", () => {
    renderSlider("[20, 50]", "{max: 50}");
    moveThumb(1, "ArrowRight");
    expect(container.textContent).toContain("Must be no more than 50");

    submit();
    expect(onAction).not.toHaveBeenCalled();
    expect(container.textContent).toContain("Must be no more than 50");

    moveThumb(1, "ArrowLeft");
    expect(container.textContent).not.toContain("Must be no more than 50");

    submit();
    expect(onAction).toHaveBeenCalledOnce();
  });

  it("still rejects an unset required slider", () => {
    renderSlider("null", "{required: true}");
    submit();

    expect(onAction).not.toHaveBeenCalled();
    expect(container.textContent).toContain("This field is required");
  });
});
