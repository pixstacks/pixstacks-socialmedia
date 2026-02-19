"use client";
import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";
import CustomSelect from "../common/CustomSelect";

const getFilteredData = (data, monthsToShow) => {
  if (!Array.isArray(data)) return [];

  const currentMonthIndex = new Date().getMonth();
  const currentYearData = data.slice(0, currentMonthIndex + 1);
  return currentYearData.slice(-monthsToShow);
};

const AdminChart = ({ title, data, dataKey, color }) => {
  const currentMonthIndex = new Date().getMonth();
  const minMonths = 3;

  const availableMonths = Array.from(
    { length: Math.max(currentMonthIndex + 1 - minMonths + 1, 1) },
    (_, i) => {
      const monthCount = i + minMonths;
      return {
        label: `${monthCount} Month`,
        value: monthCount,
      };
    }
  );

  const [selectedMonth, setSelectedMonth] = useState(
    Math.min(5, currentMonthIndex + 1)
  );

  const filteredData = getFilteredData(data, selectedMonth);
  const selectedStart = filteredData[0]?.month;
  const selectedEnd = filteredData[filteredData.length - 1]?.month;

  return (
    <>
      <div className="pxs_sec_title">
        <h6 className="fs_16 fw_600">{title}</h6>
        <CustomSelect
          options={availableMonths}
          value={{
            label: `${selectedMonth} Month`,
            value: selectedMonth,
          }}
          onChange={(e) => setSelectedMonth(e.value)}
          placeholder="Select Month"
          enableSearch={false}
        />
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={filteredData}>
          <defs>
            <linearGradient id={`color_${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.8} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Shade selected range */}
          <ReferenceArea
            x1={selectedStart}
            x2={selectedEnd}
            strokeOpacity={0}
            fill="#f0f0f0"
          />

          {/* Custom X-axis tick highlight */}
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={({ x, y, payload }) => {
              const isActive = filteredData.some(
                (item) => item.month === payload.value
              );
              return (
                <text
                  x={x}
                  y={y + 10}
                  fill={isActive ? "#000" : "#ccc"}
                  textAnchor="middle"
                >
                  {payload.value}
                </text>
              );
            }}
          />
          <YAxis axisLine={false} tickLine={false} />
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <Tooltip />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            fillOpacity={1}
            fill={`url(#color_${dataKey})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </>
  );
};

export default AdminChart;
