"use client";

import {
  defineComponent,
  useFormName,
  useIsStreaming,
  useStateField,
  type SubComponentOf,
} from "@openuidev/react-lang";
import React from "react";
import { SwitchGroup as OpenUISwitchGroup } from "../../components/SwitchGroup";
import { SwitchItem as OpenUISwitchItem } from "../../components/SwitchItem";
import { useHydrateDefaultFieldValue } from "../formDefaultValueUtils";
import { SwitchItemSchema, createSwitchGroupSchema } from "./schema";

export { SwitchItemSchema } from "./schema";

type SwitchItemProps = {
  name: string;
  label?: string;
  description?: string;
  defaultChecked?: boolean;
};

export const SwitchItem = defineComponent({
  name: "SwitchItem",
  props: SwitchItemSchema,
  description: "Individual switch toggle",
  component: () => null,
});

export const SwitchGroup = defineComponent({
  name: "SwitchGroup",
  props: createSwitchGroupSchema(SwitchItem),
  description: "Group of switch toggles",
  component: ({ props }) => {
    const isStreaming = useIsStreaming();
    const formName = useFormName();

    const field = useStateField(props.name, props.value);
    const items = React.useMemo(
      () => (props.items ?? []) as Array<SubComponentOf<SwitchItemProps>>,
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
      componentType: "SwitchGroup",
      name: field.name,
      existingValue: field.value,
      defaultValue,
    });

    if (!items.length) return null;

    const aggregate = getAggregate();

    return (
      <OpenUISwitchGroup variant={(props.variant as any) || "clear"}>
        {items.map((item, i) => (
          <OpenUISwitchItem
            key={i}
            name={item.props.name}
            label={item.props.label}
            description={item.props.description || ""}
            checked={aggregate[item.props.name] ?? item.props.defaultChecked ?? false}
            onChange={(val: boolean) => {
              const newAggregate = { ...getAggregate(), [item.props.name]: val };
              field.setValue(newAggregate);
            }}
            disabled={isStreaming}
          />
        ))}
      </OpenUISwitchGroup>
    );
  },
});
