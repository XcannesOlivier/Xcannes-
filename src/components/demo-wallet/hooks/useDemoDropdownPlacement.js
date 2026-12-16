import { useEffect, useState } from "react";

export default function useDemoDropdownPlacement(triggerRef, dropdownRef, open, heightLimit) {
  const [placement, setPlacement] = useState(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const dropdown = dropdownRef.current;
    const scrollArea = trigger?.closest("[data-demo-form-scroll]");
    if (!scrollArea || !dropdown) return;

    function placeDropdown() {
      const anchor = trigger.getBoundingClientRect();
      const bounds = scrollArea.getBoundingClientRect();
      const spaceAbove = anchor.top - bounds.top;
      const spaceBelow = bounds.bottom - anchor.bottom;
      const preferredHeight = Math.min(heightLimit, dropdown.scrollHeight);
      const opensAbove = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
      const space = opensAbove ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(0, Math.floor(Math.min(preferredHeight, space)));
      setPlacement(previous => (
        previous?.opensAbove === opensAbove && previous.maxHeight === maxHeight
          ? previous : { opensAbove, maxHeight }
      ));
    }

    placeDropdown();
    const observer = new ResizeObserver(placeDropdown);
    observer.observe(scrollArea);
    observer.observe(trigger);
    scrollArea.addEventListener("scroll", placeDropdown, { passive: true });
    return () => {
      observer.disconnect();
      scrollArea.removeEventListener("scroll", placeDropdown);
    };
  }, [triggerRef, dropdownRef, open, heightLimit]);

  return placement;
}
