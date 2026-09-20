import React from "react";

export interface ProgressItem {
  value: number;
  className?: string;
  label?: string;
}

interface ProgressLineProps {
  items: ProgressItem[];
  height?: number;
  showPercentage?: boolean;
  gap?: number; // فاصله بین بخش‌ها
}

const ProgressLine: React.FC<ProgressLineProps> = ({
  items,
  height = 12,
  showPercentage,
  gap = 4,
}) => {
  // محاسبه درصد هر آیتم
  const total = items.reduce((sum, item) => sum + item.value, 0);

  const percentages = items.map((item) => ({
    ...item,
    percentage: total > 0 ? (item.value / total) * 100 : 0,
  }));

  return (
    <div style={{ width: "100%" }} dir="ltr">
      {/* خط پیشرفت */}
      <div
        style={{
          display: "flex",
          height: `${height}px`,
          gap: `${gap}px`,
          borderRadius: height / 2,
          backgroundColor: "var(--color-surface-brandSubtle)",
        }}
      >
        {percentages.map((item, index) => (
          <div
            key={index}
            style={{
              width: `${item.percentage}%`,
              borderRadius: height / 2,
              transition: "width 0.3s ease",
            }}
            className={item.className}
            title={`${item.label || ""} ${item.percentage.toFixed(1)}%`}
          />
        ))}
      </div>

      {showPercentage && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "8px",
            fontSize: "12px",
          }}
        >
          {percentages.map((item, index) => (
            <div
              key={index}
              style={{ display: "flex", alignItems: "center", gap: "4px" }}
            >
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                }}
                className={item.className}
              />
              <span className="body-base text-font-neutral">
                {item.label && `${item.label}: `}
                {item.percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProgressLine;