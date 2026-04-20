import React, { useState, useRef, useLayoutEffect } from "react";
import ReactDOMServer from "react-dom/server";

type OverflowType = "width" | "count" | "lines";

interface UseOverflowListOptions<T> {
  items: T[];
  type: OverflowType;
  limit?: number;
  gap?: number;
  itemRender: (item: T, index: number) => React.ReactNode;
}

interface UseOverflowListReturn<T> {
  visibleItems: T[];
  overflowItems: T[];
  isOverflowing: boolean;
  dropdownOpen: boolean;
  setDropdownOpen: (open: boolean) => void;
  sourceRef: React.RefObject<HTMLDivElement>;
}

export default function useOverflowList<T>({
  items,
  type,
  limit = 1,
  gap = 8,
  itemRender,
}: UseOverflowListOptions<T>): UseOverflowListReturn<T> {
  const [visibleItems, setVisibleItems] = useState<T[]>([]); // 可见项
  const [overflowItems, setOverflowItems] = useState<T[]>([]); // 溢出项
  const [isOverflowing, setIsOverflowing] = useState(false); // 是否溢出
  const [dropdownOpen, setDropdownOpen] = useState(false); // 下拉菜单是否打开

  // 用于获取真实容器的样式（如宽度、字体大小等），以便克隆
  const sourceRef = useRef<HTMLDivElement>(null);

  // 核心计算函数：在离屏 DOM 中进行
  const calculateInShadow = () => {
    // 重置状态
    if (!items?.length) {
      setVisibleItems([]);
      setOverflowItems([]);
      setIsOverflowing(false);
      return;
    }

    // 1. 创建克隆容器
    const shadowContainer = document.createElement("div");

    // 2. 复制关键样式
    if (sourceRef.current) {
      const style = window.getComputedStyle(sourceRef.current);
      shadowContainer.style.display = style.display; // flex 或 grid
      shadowContainer.style.flexWrap = style.flexWrap;
      shadowContainer.style.gridTemplateColumns = style.gridTemplateColumns;
      shadowContainer.style.gap = style.gap;
      shadowContainer.style.width = style.width; // 关键：宽度必须一致
      shadowContainer.style.padding = style.padding;
      shadowContainer.style.boxSizing = style.boxSizing;
      shadowContainer.style.fontFamily = style.fontFamily;
      shadowContainer.style.fontSize = style.fontSize;
    }

    // 3. 将克隆容器放入页面（但在视口外），以便浏览器计算布局
    // 也可以直接 append 到 body 并设置 visibility: hidden，但离屏更稳妥
    shadowContainer.style.position = "absolute";
    shadowContainer.style.left = "-9999px";
    shadowContainer.style.top = "-9999px";
    shadowContainer.style.visibility = "hidden";
    document.body.appendChild(shadowContainer);

    try {
      // 4. 渲染所有元素到克隆容器
      // 使用 innerHTML 或 createElement，这里为了简单用 innerHTML 模拟
      // 实际项目中，最好复用 React 的渲染逻辑，或者确保生成的 HTML 结构与真实一致
      let itemsHtml = "";
      items.forEach((item, index) => {
        // 注意：这里必须包含真实的 class，否则宽高计算会错
        itemsHtml += ReactDOMServer.renderToStaticMarkup(
          itemRender(item, index),
        );
      });
      shadowContainer.innerHTML = itemsHtml;

      // 5. 获取所有子元素 DOM
      const shadowChildren = Array.from(
        shadowContainer.children,
      ) as HTMLElement[];

      let visibleCount = items.length; // 默认全部可见

      if (type === "count") {
        visibleCount = Math.min(limit, items.length);
      } else if (type === "width") {
        // 宽度模式需要测量真实宽度
        // 注意：innerHTML 创建的 div 没有内容，宽度可能为 0
        // **修正**：在真实场景中，你需要测量“平均宽度”或者传入预估宽度
        // 这里为了演示逻辑，假设我们通过某种方式获取了宽度
        // 实际建议：如果是宽度截断，通常不需要克隆，直接测量第一个元素即可
        let currentWidth = 0;
        const containerWidth = shadowContainer.clientWidth;
        // 假设按钮占位 60px
        const effectiveWidth = containerWidth - 60;

        for (let i = 0; i < shadowChildren.length; i++) {
          // 这里需要真实的 offsetWidth，但因为 innerHTML 没内容，我们需要模拟或测量
          // 这是一个难点：克隆的 DOM 没有内容，宽度为 0。
          // **解决方案**：对于宽度模式，通常不推荐全量克隆，或者需要把真实内容也塞进去（性能差）。
          // 替代方案：宽度模式回退到“预估平均宽度”计算，或者只克隆第一个元素测量。

          // 这里为了演示“行数模式”的正确性，宽度模式我们简化处理：
          // 假设我们通过 sourceRef 获取了第一个真实元素的宽度作为基准
          const firstRealEl = sourceRef.current
            ?.firstElementChild as HTMLElement;
          const itemWidth = firstRealEl ? firstRealEl.offsetWidth : 100; // Fallback

          if (currentWidth + itemWidth + (i > 0 ? gap : 0) <= effectiveWidth) {
            currentWidth += itemWidth + (i > 0 ? gap : 0);
          } else {
            visibleCount = i;
            break;
          }
        }
      } else if (type === "lines") {
        // --- 核心：行数测量 ---
        if (shadowChildren.length) {
          const childHeight = shadowChildren[0].offsetHeight;
          const limitHeight = childHeight * limit + gap * (limit - 1);
          // 获取第 limit 个元素（索引 limit-1）的 offsetTop
          // 这就是第 limit 行的“基准线”

          // 遍历后续元素，看谁的 offsetTop 超过了基准线
          for (let i = limit; i < shadowChildren.length; i++) {
            if (shadowChildren[i].offsetTop > limitHeight) {
              visibleCount = i;
              break;
            }
          }
          // 如果循环结束都没超过，说明所有元素都在 limit 行内（虽然个数超了，但行数没超）
          // 此时 visibleCount 保持 items.length
        }
      }

      // 6. 分割数组
      if (visibleCount < items.length) {
        setVisibleItems(items.slice(0, visibleCount));
        setOverflowItems(items.slice(visibleCount));
        setIsOverflowing(true);
      } else {
        setVisibleItems(items);
        setOverflowItems([]);
        setIsOverflowing(false);
      }
    } finally {
      // 7. 清理：移除克隆容器
      document.body.removeChild(shadowContainer);
    }
  };

  // 使用 useLayoutEffect 确保在页面绘制前完成计算，避免闪烁
  useLayoutEffect(() => {
    // 稍微延迟一点，确保 sourceRef 已经挂载并有了样式
    // 或者直接运行，因为 sourceRef 只是用来读样式，不读内容
    // 使用 requestAnimationFrame 或 setTimeout 将 setState 移出同步执行上下文
    // 避免在 effect 中直接同步调用 setState 导致的级联渲染问题
    requestAnimationFrame(() => {
      calculateInShadow();
    });

    // 监听窗口大小变化
    const handleResize = () => calculateInShadow();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [items, type, limit, gap]); // 依赖项

  return {
    visibleItems,
    overflowItems,
    isOverflowing,
    dropdownOpen,
    setDropdownOpen,
    sourceRef: sourceRef as React.RefObject<HTMLDivElement>,
  };
}
