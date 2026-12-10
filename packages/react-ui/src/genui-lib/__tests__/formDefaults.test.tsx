// @vitest-environment jsdom
import { createLibrary, Renderer } from "@openuidev/react-lang";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Button } from "../Button";
import { Buttons } from "../Buttons";
import { CheckBoxGroup, CheckBoxItem } from "../CheckBoxGroup";
import { Form } from "../Form";
import { FormControl } from "../FormControl";
import { RadioGroup, RadioItem } from "../RadioGroup";
import { Slider } from "../Slider";
import { SwitchGroup, SwitchItem } from "../SwitchGroup";

const library = createLibrary({
  root: "Form",
  components: [
    Form,
    FormControl,
    Button,
    Buttons,
    RadioGroup,
    RadioItem,
    Slider,
    CheckBoxGroup,
    CheckBoxItem,
    SwitchGroup,
    SwitchItem,
  ],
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
  {
    control: "CheckBoxGroup",
    field: "topics",
    input:
      'CheckBoxGroup("topics", [CheckBoxItem("News", "", "news", true), CheckBoxItem("Offers", "", "offers")], {required: true})',
    displayed: '[role="checkbox"][aria-checked="true"]',
    value: { news: true, offers: false },
  },
  {
    control: "SwitchGroup",
    field: "alerts",
    input:
      'SwitchGroup("alerts", [SwitchItem("Email", "", "email", true), SwitchItem("SMS", "", "sms")])',
    displayed: '[role="switch"][aria-checked="true"]',
    value: { email: true, sms: false },
  },
])("submits the displayed default of an untouched $control on the first click", (testCase) => {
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

it("still rejects a required CheckBoxGroup with nothing checked by default", () => {
  const container = document.createElement("div");
  const root = createRoot(container);
  const onAction = vi.fn();
  const response = `root = Form("preferences", buttons, [field])
field = FormControl("Topics", CheckBoxGroup("topics", [CheckBoxItem("News", "", "news")], {required: true}))
buttons = Buttons([Button("Submit", Action([@ToAssistant("Submit")]), "primary")])`;

  try {
    act(() => {
      root.render(<Renderer library={library} response={response} onAction={onAction} />);
    });
    const submit = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Submit",
    );
    act(() => submit?.click());

    expect(onAction).not.toHaveBeenCalled();
  } finally {
    act(() => root.unmount());
  }
});
