import { useMemo, useRef } from 'react'

type TabItem = {
  id: string
  label: string
}

type SwipeTabsProps = {
  tabs: TabItem[]
  activeTab: string
  onTabChange: (tabId: string) => void
}

export function SwipeTabs({ tabs, activeTab, onTabChange }: SwipeTabsProps) {
  const startX = useRef(0)
  const activeIndex = useMemo(() => tabs.findIndex((tab) => tab.id === activeTab), [tabs, activeTab])

  return (
    <div
      className="swipe-tabs"
      onTouchStart={(event) => {
        startX.current = event.changedTouches[0].clientX
      }}
      onTouchEnd={(event) => {
        const delta = event.changedTouches[0].clientX - startX.current
        if (Math.abs(delta) < 45) return

        if (delta < 0 && activeIndex < tabs.length - 1) {
          onTabChange(tabs[activeIndex + 1].id)
        }

        if (delta > 0 && activeIndex > 0) {
          onTabChange(tabs[activeIndex - 1].id)
        }
      }}
    >
      {tabs.map((tab) => (
        <button
          type="button"
          key={tab.id}
          className={tab.id === activeTab ? 'tab active' : 'tab'}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
