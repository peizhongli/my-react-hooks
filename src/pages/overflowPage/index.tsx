import React, { forwardRef, useImperativeHandle } from "react";
import "./index.less";
import WidthMode from "./widthMode";
import CountMode from "./countMode";
import MultipleLineMode from "./multipleLineMode";
import { Divider } from "antd";

const OverflowPage = forwardRef((props, ref) => {
  useImperativeHandle(ref, () => ({}));

  return (
    <>
      <WidthMode />
      <Divider dashed />
      <CountMode />
      <Divider dashed />
      <MultipleLineMode />
    </>
  );
});

OverflowPage.displayName = "OverflowPage";
export default OverflowPage;
