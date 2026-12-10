// @vitest-environment jsdom
import { createLibrary, Renderer } from "@openuidev/react-lang";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Button } from "../Button";
import { Buttons } from "../Buttons";
import { Form } from "../Form";
import { FormControl } from "../FormControl";
import { RadioGroup, RadioItem } from "../RadioGroup";
import { Slider } from "../Slider";

const library = createLibrary({
  root: "Form",
  components: [Form, FormControl, Button, Buttons, RadioGroup, RadioItem, Slider],
});

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

it.each([
  {
    control: "RadioGroup",
    field: "time",
    input: 'RadioGroup("time", [RadioItem("Morning", "", "morning")], "morning", {required: true})',
    displayed: '[role="radio"][aria-checked="true"]',
    value: "morning",
  },
  {
    control: "Slider",
    field: "budget",
    input: 'Slider("budget", "continuous", 0, 100, 1, [25], "Budget", {required: true})',
    displayed: '[role="slider"][aria-valuenow="25"]',
    value: [25],
  },
])("submits a required $control's displayed default on the first click", (testCase) => {
  const { field, input, displayed, value } = testCase;
  const container = document.createElement("div");
  const root = createRoot(container);
  const onAction = vi.fn();
  const response = `root = Form("preferences", buttons, [field])
field = FormControl("Preference", ${input})
buttons = Buttons([Button("Submit", Action([@ToAssistant("Submit")]), "primary")])`;

  try {
    for (const isStreaming of [true, false]) {
      act(() => {
        root.render(
          <Renderer
            library={library}
            response={response}
            isStreaming={isStreaming}
            onAction={onAction}
          />,
        );
      });
    }

    expect(container.querySelector(displayed)).not.toBeNull();
    const submit = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Submit",
    );
    expect(submit).toBeDefined();
    act(() => submit?.click());

    expect(onAction).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        formState: { preferences: { [field]: expect.objectContaining({ value }) } },
      }),
    );
  } finally {
    act(() => root.unmount());
  }
});
