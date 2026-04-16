import React, { useState, useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// Generate realistic AR pipeline data
const generateARData = (quarter) => {
  const quarterMonths = {
    Q1: ['January', 'February', 'March'],
    Q2: ['April', 'May', 'June'],
    Q3: ['July', 'August', 'September'],
    Q4: ['October', 'November', 'December'],
  };

  const months = quarterMonths[quarter] || quarterMonths.Q1;
  const baseValues = {
    Q1: { opening: 245000, invoices: 580000, collections: 520000, writeoffs: 18000 },
    Q2: { opening: 287000, invoices: 625000, collections: 598000, writeoffs: 22000 },
    Q3: { opening: 292000, invoices: 710000, collections: 645000, writeoffs: 25000 },
    Q4: { opening: 332000, invoices: 890000, collections: 785000, writeoffs: 28000 },
  };

  const base = baseValues[quarter];
  const data = [];
  let runningBalance = base.opening;

  months.forEach((month, index) => {
    const variance = (Math.random() - 0.5) * 0.15; // Â±7.5% variance
    const invoices = Math.round(base.invoices / 3 * (1 + variance));
    const collections = Math.round(base.collections / 3 * (1 + variance / 2));
    const writeoffs = Math.round(base.writeoffs / 3 * (1 + variance));

    const closing = runningBalance + invoices - collections - writeoffs;
    const collectionRate = ((collections / (runningBalance + invoices)) * 100).toFixed(1);

    data.push({
      month,
      openingBalance: runningBalance,
      newInvoices: invoices,
      collections: -collections,
      writeoffs: -writeoffs,
      closingBalance: Math.max(0, closing),
      collectionRate: parseFloat(collectionRate),
      totalInflow: invoices,
      totalOutflow: collections + writeoffs,
    });

    runningBalance = Math.max(0, closing);
  });

  return data;
};

/z)turn null;
};

// KPI Card Component