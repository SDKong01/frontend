'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import EditorJS from '@editorjs/editorjs';
import List from '@editorjs/list';
import Paragraph from '@editorjs/paragraph';
import Header from '@editorjs/header';
import AddNumbersPlugin from '@/components/composed/reportPlugins/AddNumbersPlugin';
import { AddNumbersDialog } from '@/components/composed/reportPlugins/AddNumbersDialog';
import { setupToolSections } from '@/components/composed/reportPlugins/ToolSectionManager';
import '@/components/composed/reportPlugins/tool-sections.css';
import { DatasetPickerDialog } from '@/components/composed/reportPlugins/DatasetPickerDialog';
import TableTool from '@/components/composed/reportPlugins/TableTool';
import PlotlyChartPlugin from '@/components/composed/reportPlugins/PlotyChartPlugin';
import KStatsTool from '@/components/composed/reportPlugins/KStatsTool';
import { Button } from '@/components/ui/button';
import { exportReportToPDF } from '@/utilities/exportReportToPDF';
import ForcastChartPlugin from '@/components/composed/reportPlugins/ForcastChartPlugin';
import ForcastTablePlugin from '@/components/composed/reportPlugins/ForcastTablePlugin';

const ReportEditor = () => {
  const editorRef = useRef<EditorJS | null>(null);
  const holderRef = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef<boolean>(false);

  const [addNumbersDialog, setAddNumbersDialog] = useState<{ open: boolean; data?: any; onSave?: any }>({ open: false });
  const [datasetDialog, setDatasetDialog] = useState<{ open: boolean; mode: 'table' | 'chart' | 'stats' | 'forcastChart' |'forcastTable'; onSelect?: any }>({
    open: false,
    mode: 'table',
  });

  useEffect(() => {
    if (initializedRef.current) return; // prevent re-init (handles React strict mode)
    initializedRef.current = true;
    if (!holderRef.current) return;

    const editor = new EditorJS({
      holder: holderRef.current,
      autofocus: true,
      tools: {
        paragraph: {
          class: Paragraph as any,
          inlineToolbar: true,
          config: { preserveBlank: true },
        },
        header: {
          class: Header as any,
          inlineToolbar: true,
          config: {
            placeholder: 'Enter a header',
            levels: [1, 2, 3, 4, 5, 6],
            defaultLevel: 2,
          },
        },
        list: { class: List, inlineToolbar: true, },
        addNumbers: {
          class: AddNumbersPlugin,
          config: { onEdit: (data: any, onSave: any) => setAddNumbersDialog({ open: true, data, onSave }) },
        },
        table: {
          class: TableTool,
          config: {
            openDatasetDialog: (mode: 'table' | 'chart' | 'stats', onSelect: any) =>
              setDatasetDialog({ open: true, mode, onSelect }),
          },
        },
        plotlyChart: {
          class: PlotlyChartPlugin,
          config: {
            openDatasetDialog: (mode: 'chart', onSelect: any) =>
              setDatasetDialog({ open: true, mode, onSelect }),
          },
        },
        stats: {
          class: KStatsTool,
          config: {
            openDatasetDialog: (mode: 'stats', onSelect: any) =>
              setDatasetDialog({ open: true, mode, onSelect }),
          },
        },
        forcastChart: {
          class: ForcastChartPlugin,
          config: {
            openDatasetDialog: (mode: 'forcastChart', onSelect: any) =>
              setDatasetDialog({ open: true, mode, onSelect }),
          },
        },
        forcastTable: {
          class: ForcastTablePlugin,
          config: {
            openDatasetDialog: (mode: 'forcastTable', onSelect: any) =>
              setDatasetDialog({ open: true, mode, onSelect }),
          },
        },
      },
      onReady: () => {
        console.log(' Editor ready');
        editorRef.current = editor;
        setupToolSections(editor); 
      },
      onChange: async () => {
        const data = await editor.save();
        console.log('Live editor data:', data);
      },
    });

    editorRef.current = editor;

    return () => {
      editor.destroy?.();
      editorRef.current = null;
    };
  }, []);

  /** Export PDF **/
 const handleExportPDF = useCallback(async () => {
    const editor = editorRef.current;
    if (!editor) {
      alert('Editor not ready');
      return;
    }

    try {
      // ensure the instance is fully ready before saving
      await (editor as any).isReady;
      const data = await editor.save();

      if (!data.blocks || data.blocks.length === 0) {
        alert('No content to export');
        return;
      }
      await exportReportToPDF(data.blocks, 'report.pdf');
    } catch (error) {
      console.error('Export error:', error);
    }
  }, []);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Report Editor</h2>
        <Button
          variant="outline"
          className="bg-blue-50 text-blue-700 border-blue-400 hover:bg-blue-700 hover:text-white z-10 relative"
          onClick={handleExportPDF}
        >
          Export PDF
        </Button>
      </div>

      <div
        ref={holderRef}
        id="report-editor"
        className="min-h-[400px] border border-gray-300 rounded-md p-4"
      >
      </div>

      <AddNumbersDialog
        open={addNumbersDialog.open}
        initialValues={addNumbersDialog.data}
        onSave={(values) => addNumbersDialog.onSave?.(values)}
        onClose={() => setAddNumbersDialog({ open: false })}
      />

      <DatasetPickerDialog
        open={datasetDialog.open}
        mode={datasetDialog.mode}
        onSelect={(subset) => datasetDialog.onSelect?.(subset)}
        onClose={() => setDatasetDialog({ open: false, mode: 'table' })}
      />
    </>
  );
};

export default ReportEditor;
