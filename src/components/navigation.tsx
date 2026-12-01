import React from "react";
import { Flex } from "@chakra-ui/react";
import { ActionItems } from "@/data/routes";
import { nanoid } from "nanoid";

const Navigation = () => {
  const renderActionItems = () => {
    return ActionItems.map((action) => action.component && <action.component key={nanoid()} />);
  };

  return (
    <Flex as="header" align="center" alignContent="center" justify="flex-end" px={8} py={4}>
      <Flex>{renderActionItems()}</Flex>
    </Flex>
  );
};

export default Navigation;
