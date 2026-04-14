import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileSpreadsheet, Download, FileJson } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';

export function ReportsPage() {
    const [loading, setLoading] = useState(false);
    const [dateStr, setDateStr] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM

    const handleDownload = async (type: string) => {
        const toastId = toast.loading('Generating report...');
        try {
            const [year, month] = dateStr.split('-');
            let endpoint = '';
            let filename = '';

            if (type === 'gstr1-excel') {
                endpoint = `/reports/gstr1/excel?month=${month}&year=${year}`;
                filename = `GSTR1-${month}-${year}.xlsx`;
            } else if (type === 'gstr1-csv') {
                endpoint = `/reports/gstr1/csv?month=${month}&year=${year}`;
                filename = `GSTR1-${month}-${year}.csv`;
            } else if (type === 'tally-xml') {
                // Just downloading current month for demo
                const start = new Date(parseInt(year), parseInt(month) - 1, 1).toISOString();
                const end = new Date(parseInt(year), parseInt(month), 0).toISOString();
                endpoint = `/reports/tally/vouchers?startDate=${start}&endDate=${end}`;
                filename = `Tally-${month}-${year}.xml`;
            }

            if (!endpoint) return;

            const res = await api.get(endpoint, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Report downloaded!', { id: toastId });
        } catch {
            toast.error('Failed to generate report', { id: toastId });
        }
    };

    return (
        <div className="animate-fade-in">
            <PageHeader title="Reports & Exports" description="Generate tax and accounting reports" />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>GSTR-1 Report</CardTitle>
                        <CardDescription>Monthly B2B and B2C sales summary for GST filing</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-1 block">Filing Period</label>
                            <Input type="month" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Button onClick={() => handleDownload('gstr1-excel')} className="w-full justify-start" variant="outline">
                                <FileSpreadsheet className="w-4 h-4 mr-2" /> Export as Excel
                            </Button>
                            <Button onClick={() => handleDownload('gstr1-csv')} className="w-full justify-start" variant="outline">
                                <Download className="w-4 h-4 mr-2" /> Export as CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Tally Export</CardTitle>
                        <CardDescription>Export sales vouchers in Tally ERP9 / Prime format</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-1 block">Period</label>
                            <Input type="month" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
                        </div>
                        <Button onClick={() => handleDownload('tally-xml')} className="w-full justify-start mt-[11px]" variant="outline">
                            <FileJson className="w-4 h-4 mr-2" /> Download XML
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Stock Valuation</CardTitle>
                        <CardDescription>Current closing stock valuation and inventory health</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">Generates a real-time snapshot of your warehouse inventory valuation.</p>
                        <Button className="w-full justify-start" variant="outline" onClick={() => toast('Feature coming soon!')}>
                            <Download className="w-4 h-4 mr-2" /> Export Stock Report
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
