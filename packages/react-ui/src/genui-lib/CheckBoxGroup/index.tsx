"use client";

import {
  defineComponent,
  parseStructuredRules,
  useFormName,
  useFormValidation,
  useIsStreaming,
  useStateField,
  type SubComponentOf,
} from "@openuidev/react-lang";
import React from "react";
import { CheckBoxGroup as OpenUICheckBoxGroup } from "../../components/CheckBoxGroup";
import { CheckBoxItem as OpenUICheckBoxItem } from "../../components/CheckBoxItem";
import { useHydrateDefaultFieldValue } from "../formDefaultValueUtils";
import { CheckBoxItemSchema, createCheckBoxGroupSchema } from "./schema";

export { CheckBoxItemSchema } from "./schema";

type CheckBoxItemProps = {
  name: string;
  label: string;
  description: string;
  defaultChecked?: boolean;
};

export const CheckBoxItem = defineComponent({
  name: "CheckBoxItem",
  props: CheckBoxItemSchema,
  description: "",
  component: () => null,
});

export const CheckBoxGroup = defineComponent({
  name: "CheckBoxGroup",
  props: createCheckBoxGroupSchema(CheckBoxItem),
  description: "",
  component: ({ props }) => {
    const isStreaming = useIsStreaming();
    const formName = useFormName();
    const formValidation = useFormValidation();

    const field = useStateField(props.name, props.value);
    const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
    const hasRules = rules.length > 0;
    const items = React.useMemo(
      () => (props.items ?? []) as Array<SubComponentOf<CheckBoxItemProps>>,
      [props.items],
    );

    // Aggregate: map of item name → checked boolean
    const getAggregate = React.useCallback((): Record<string, boolean> => {
      const stored = field.value;
      const result: Record<string, boolean> = {};
      for (const item of items) {
        result[item.props.name] = stored?.[item.props.name] ?? item.props.defaultChecked ?? false;
      }
      return result;
    }, [field.value, items]);

    // Only an explicitly checked item counts as a default worth storing.
    const defaultValue = React.useMemo(() => {
      if (field.isReactive || !items.some((item) => item.props.defaultChecked)) return undefined;
      return Object.fromEntries(
        items.map((item) => [item.props.name, item.props.defaultChecked ?? false]),
      );
    }, [field.isReactive, items]);

    useHydrateDefaultFieldValue({
      formName,
      componentType: "CheckBoxGroup",
      name: field.name,
      existingValue: field.value,
      defaultValue,
    });
    const validationValue = field.value ?? defaultValue;

    React.useEffect(() => {
      if (!isStreaming && hasRules && formValidation) {
        formValidation.registerField(field.name, rules, () => validationValue);
        return () => formValidation.unregisterField(field.name);
      }
      return undefined;
    }, [field.name, formValidation, hasRules, isStreaming, rules, validationValue]);

    if (!items.length) return null;

    const aggregate = getAggregate();

    return (
      <OpenUICheckBoxGroup>
        {items.map((item, i) => (
          <OpenUICheckBoxItem
            key={i}
            name={item.props.name}
            label={item.props.label}
            description={item.props.description || ""}
            checked={aggregate[item.props.name] ?? item.props.defaultChecked ?? false}
            onChange={(val: boolean) => {
              const newAggregate = { ...getAggregate(), [item.props.name]: val };
              field.setValue(newAggregate);
              if (hasRules) {
                formValidation?.validateField(field.name, newAggregate, rules);
              }
            }}
            disabled={isStreaming}
          />
        ))}
      </OpenUICheckBoxGroup>
    );
  },
});
