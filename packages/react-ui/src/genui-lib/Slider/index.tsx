"use client";

import {
  defineComponent,
  parseStructuredRules,
  useFormName,
  useFormValidation,
  useIsStreaming,
  useStateField,
  validate,
  type ParsedRule,
} from "@openuidev/react-lang";
import React from "react";
import { SliderBlock as OpenUISliderBlock } from "../../components/Slider";
import { useHydrateDefaultFieldValue } from "../formDefaultValueUtils";
import { SliderSchema } from "./schema";

export { SliderSchema } from "./schema";

function getValidationValue(values: number[] | undefined, rules: ParsedRule[]) {
  return values?.find((value) => validate(value, rules) !== undefined) ?? values?.[0];
}

export const Slider = defineComponent({
  name: "Slider",
  props: SliderSchema,
  description: "Numeric slider input; supports continuous and discrete (stepped) variants",
  component: ({ props }) => {
    const isStreaming = useIsStreaming();
    const formName = useFormName();
    const formValidation = useFormValidation();

    const field = useStateField(props.name, props.value);
    const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
    const hasRules = rules.length > 0;
    const value = field.value ?? props.defaultValue;
    const defaultValue = field.isReactive ? undefined : props.defaultValue;
    const validationValue = field.value ?? defaultValue;

    useHydrateDefaultFieldValue({
      formName,
      componentType: "Slider",
      name: field.name,
      existingValue: field.value,
      defaultValue,
    });

    React.useEffect(() => {
      if (!isStreaming && hasRules && formValidation) {
        formValidation.registerField(field.name, rules, () =>
          getValidationValue(validationValue, rules),
        );
        return () => formValidation.unregisterField(field.name);
      }
      return undefined;
    }, [field.name, formValidation, hasRules, isStreaming, rules, validationValue]);

    return (
      <OpenUISliderBlock
        label={(props.label as string) || field.name}
        name={field.name}
        variant={(props.variant as "continuous" | "discrete") || "continuous"}
        min={props.min as number}
        max={props.max as number}
        step={props.step as number | undefined}
        defaultValue={value != null ? (value as number[]) : undefined}
        onValueCommit={(vals: number[]) => {
          field.setValue(vals);
          if (hasRules) {
            formValidation?.validateField(field.name, getValidationValue(vals, rules), rules);
          }
        }}
        disabled={isStreaming}
        isStreaming={isStreaming}
      />
    );
  },
});
