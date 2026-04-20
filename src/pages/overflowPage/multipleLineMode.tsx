import React, { useState, forwardRef, useImperativeHandle } from "react";
import useOverflowList from "@/hooks/useOverflowList";
import { items } from "@/mock/overflowList";
import "./index.less";
import { Popover } from "antd";

type ItemType = {
  name: string;
};
const itemRender = (item: ItemType, index: number) => (
  <span key={index}>{item.name}</span>
);
const renderItems = (items: ItemType[]) =>
  items.map((item, index) => itemRender(item, index));
const inputStyle: React.CSSProperties = {
  ["--bgColor" as string]: "#FFF2DF",
  ["--textColor" as string]: "#FF8E05",
  flexWrap: "wrap",
};

const OverflowPage = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState(items);

  useImperativeHandle(ref, () => ({}));

  const {
    visibleItems,
    overflowItems,
    sourceRef,
    isOverflowing,
    dropdownOpen,
    setDropdownOpen,
  } = useOverflowList({
    items: dataList,
    type: "lines",
    limit: 2,
    itemRender,
  });
  return (
    <div
      className="overflow_wrapper"
      ref={sourceRef}
      style={inputStyle as React.CSSProperties}
    >
      {dataList?.length ? (
        renderItems(visibleItems)
      ) : (
        <span className="no_input">暂无数据</span>
      )}
      {isOverflowing && (
        <Popover
          content={
            <div className={"popover_content"} style={inputStyle}>
              {renderItems(overflowItems)}
            </div>
          }
          trigger="click"
          open={dropdownOpen}
          onOpenChange={setDropdownOpen}
          placement="bottom"
        >
          <div
            className={"over_btn"}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
          >
            更多更多
          </div>
        </Popover>
      )}
    </div>
  );
});

OverflowPage.displayName = "OverflowPage";
export default OverflowPage;
