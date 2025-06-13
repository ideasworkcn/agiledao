import React, { useState } from 'react';
import type { UserStory } from "@/types/Model";
import { FaRobot } from 'react-icons/fa';

interface Column {
  key: keyof UserStory;
  name: string;
  width?: string;
  editable?: boolean;
  resizable?: boolean;
  sortable?: boolean;
  type?: 'string'|'number'|'textarea';
}

interface SortConfig {
  key: keyof UserStory | null;
  direction: 'asc' | 'desc';
}

interface EditableDataGridProps {
  columns: Column[];
  rows: UserStory[];
  onRowsChange: (updatedRows: UserStory[], options: { indexes: number[] }) => void;
}

const EditableDataGrid: React.FC<EditableDataGridProps> = ({ columns, rows, onRowsChange }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [loadingRows, setLoadingRows] = useState<Record<number, boolean>>({});

  const handleSort = (columnKey: keyof UserStory) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === columnKey && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: columnKey, direction });
  };

  const sortedRows = React.useMemo(() => {
    if (!sortConfig.key) return rows;

    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key!];
      const bValue = b[sortConfig.key!];

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' 
          ? aValue - bValue
          : bValue - aValue;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return 0;
    });
  }, [rows, sortConfig]);

  const handleInputChange = (rowIndex: number, columnKey: keyof UserStory, value: string) => {
    setInputValues((prev) => ({
      ...prev,
      [`${rowIndex}-${columnKey.toString()}`]: value,
    }));
  };

  const saveChanges = (rowIndex: number, columnKey: keyof UserStory) => {
    const inputValue = inputValues[`${rowIndex}-${columnKey.toString()}`];
    const columnType = columns.find(col => col.key === columnKey)?.type;
    
    let parsedValue: string | number | null = inputValue || sortedRows[rowIndex][columnKey] as string;
    
    if (columnType === 'number') {
      if (!inputValue) {
        parsedValue = null;
      } else {
        const numValue = parseInt(inputValue);
        parsedValue = isNaN(numValue) ? sortedRows[rowIndex][columnKey] as number : numValue;
      }
    }

    const originalIndex = rows.findIndex(row => row.id === sortedRows[rowIndex].id);
    const updatedRows = rows.map((row, index) =>
      index === originalIndex ? { 
        ...row, 
        [columnKey]: parsedValue
      } : row
    );
    onRowsChange(updatedRows, { indexes: [originalIndex] });
    
    setInputValues(prev => {
      const newValues = { ...prev };
      delete newValues[`${rowIndex}-${columnKey.toString()}`];
      return newValues;
    });
  };

  const handleInputBlur = (rowIndex: number, columnKey: keyof UserStory) => {
    saveChanges(rowIndex, columnKey);
  };

  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, columnKey: keyof UserStory) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      saveChanges(rowIndex, columnKey);
      const nextInput = document.querySelector(
        `input[data-row="${rowIndex}"][data-col="${columns.findIndex(col => col.key === columnKey) + 1}"]`
      ) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const handleAIClick = async (rowIndex: number) => {
    try {
      setLoadingRows(prev => ({...prev, [rowIndex]: true}));
      const story = sortedRows[rowIndex];
      const prompt = ` ${story.name}`;

      const response = await fetch('/api/ai/backlog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt
        })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`生成演示步骤失败: ${errorText}`);
      }
      const data = await response.json();
      const { estimate, howtodemo } = data;
      const text = (howtodemo || '').trim();
      const estimateNum = parseInt(estimate);
      
      console.log('AI生成的演示步骤:', text);
      
      const originalIndex = rows.findIndex(r => r.id === sortedRows[rowIndex].id);
      if (originalIndex >= 0) {
        setLoadingRows(prev => ({...prev, [rowIndex]: false}));
        handleInputChange(originalIndex, 'howtodemo', text);
        if (!isNaN(estimateNum)) {
          handleInputChange(originalIndex, 'estimate', estimateNum.toString());
        }
        
        const updatedRows = rows.map((r, i) => 
          i === originalIndex ? { 
            ...r, 
            howtodemo: text,
            estimate: !isNaN(estimateNum) ? estimateNum : r.estimate
          } : r
        );
        onRowsChange(updatedRows, { indexes: [originalIndex] });
      }
    } catch (error) {
      console.error('生成演示步骤时出错:', error);
      setLoadingRows(prev => ({...prev, [rowIndex]: false}));
    }
  };

  const renderEditableField = (col: Column, rowIndex: number, row: UserStory) => {
    const rawValue = inputValues[`${rowIndex}-${col.key.toString()}`] ?? row[col.key];
    const value = typeof rawValue === 'string' || typeof rawValue === 'number' 
      ? rawValue 
      : '';
    
    if (col.type === 'textarea') {
      return (
        <textarea
          value={value}
          onChange={(e) => handleInputChange(rowIndex, col.key, e.target.value)}
          onBlur={() => handleInputBlur(rowIndex, col.key)}
          onKeyDown={(e) => handleKeyDown(e, rowIndex, col.key)}
          data-row={rowIndex}
          className="w-full bg-transparent border-b border-gray-200 focus:border-blue-500 focus:outline-none transition-colors duration-200 py-1 resize-y min-h-[2rem]"
          rows={1}
        />
      );
    }

    return (
      <div className="flex items-center">
        <input
          type={col.type === 'number' ? 'number' : 'text'}
          value={value}
          onChange={(e) => handleInputChange(rowIndex, col.key, e.target.value)}
          onBlur={() => handleInputBlur(rowIndex, col.key)}
          onKeyDown={(e) => handleKeyDown(e, rowIndex, col.key)}
          data-row={rowIndex}
          className="w-full bg-transparent border-b border-gray-200 focus:border-blue-500 focus:outline-none transition-colors duration-200 py-1"
        />
        {col.key === 'howtodemo' && (
          <button 
            onClick={() => handleAIClick(rowIndex)}
            className="ml-2 text-blue-500 hover:text-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="AI填充"
            aria-label="AI填充"
            disabled={loadingRows[rowIndex]}
          >
            {loadingRows[rowIndex] ? (
              <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <FaRobot className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
    );
  };

  const renderCellContent = (col: Column, row: UserStory) => {
    const value = row[col.key];
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return value.toString();
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key.toString()}
                className={`h-8 px-2 text-xs font-medium text-muted-foreground border-b cursor-pointer text-left ${
                  col.key === 'number' || col.key === 'name' || col.key === 'status' || col.key === 'importance'
                    ? ''
                    : 'hidden md:table-cell'
                }`}
                style={{ width: col.width }}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <div className="flex items-center justify-between">
                  <span>{col.name}</span>
                  {sortConfig.key === col.key && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              className="hover:bg-muted/50 data-[state=selected]:bg-muted"
            >
              {columns.map((col) => (
                <td
                  key={col.key.toString()}
                  className={`p-2 align-middle text-sm ${
                    col.key === 'number' || col.key === 'name' || col.key === 'status' ||  col.key === 'importance'
                      ? ''
                      : 'hidden md:table-cell'
                  }`}
                  style={{ width: col.width }}
                >
                  {col.editable ? (
                    renderEditableField(col, rowIndex, row)
                  ) : (
                    <span className="text-foreground">{renderCellContent(col, row)}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EditableDataGrid;