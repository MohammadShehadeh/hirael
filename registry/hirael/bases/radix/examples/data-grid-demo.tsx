'use client';

import * as React from 'react';

import { useT } from '@/lib/demo-locale';
import {
  DataGrid,
  DataGridAddRow,
  DataGridSelectionSummary,
  DataGridTable,
  DataGridToolbar,
  type DataGridColumn,
  type DataGridRow,
} from '@/registry/hirael/bases/radix/components/data-grid';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const DataGridDemo = () => {
  const t = useT();
  const stages = [
    t({ en: 'Lead', ar: 'عميل محتمل' }),
    t({ en: 'Proposal', ar: 'عرض' }),
    t({ en: 'Won', ar: 'تم الفوز' }),
  ];
  const columns: DataGridColumn[] = [
    { key: 'account', header: t({ en: 'Account', ar: 'الحساب' }), width: 180 },
    { key: 'owner', header: t({ en: 'Owner', ar: 'المسؤول' }), width: 140 },
    { key: 'stage', header: t({ en: 'Stage', ar: 'المرحلة' }), type: 'select', options: stages, width: 130 },
    { key: 'seats', header: t({ en: 'Seats', ar: 'المقاعد' }), type: 'number', width: 90 },
    {
      key: 'value',
      header: t({ en: 'Value', ar: 'القيمة' }),
      type: 'number',
      width: 120,
      format: (value) => money.format(value),
    },
    { key: 'renewal', header: t({ en: 'Auto renew', ar: 'تجديد تلقائي' }), type: 'checkbox', width: 110 },
  ];
  const [rows, setRows] = React.useState<DataGridRow[]>(() => [
    { account: 'Northwind', owner: 'Jane Doe', stage: stages[2], seats: 40, value: 19200, renewal: true },
    { account: 'Acme Labs', owner: 'John Doe', stage: stages[1], seats: 12, value: 5760, renewal: false },
    { account: 'Globex', owner: 'Jane Doe', stage: stages[0], seats: 85, value: 40800, renewal: false },
    { account: 'Initech', owner: 'Richard Roe', stage: stages[1], seats: 20, value: 9600, renewal: true },
    { account: 'Contoso', owner: 'John Doe', stage: stages[2], seats: 150, value: 72000, renewal: true },
  ]);

  return (
    <DataGrid columns={columns} rows={rows} onRowsChange={setRows} className="w-full max-w-3xl">
      <DataGridTable label={t({ en: 'Deals', ar: 'الصفقات' })} />
      <DataGridToolbar>
        <DataGridAddRow>{t({ en: 'Add row', ar: 'إضافة صف' })}</DataGridAddRow>
        <DataGridSelectionSummary
          format={(count, sum) =>
            sum === null
              ? t({ en: `${count} selected`, ar: `${count} محدد` })
              : t({ en: `${count} selected, sum ${sum}`, ar: `${count} محدد، المجموع ${sum}` })
          }
        />
      </DataGridToolbar>
    </DataGrid>
  );
};

export default DataGridDemo;
