import { type BusinessData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Download, FileJson, FileSpreadsheet } from "lucide-react";

interface ExportButtonsProps {
  businesses: BusinessData[];
}

export function ExportButtons({ businesses }: ExportButtonsProps) {
  const exportToJSON = () => {
    const dataStr = JSON.stringify(businesses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `justdial-businesses-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    if (businesses.length === 0) return;

    const headers = [
      'Name', 'Contact Number', 'Alt Phones', 'WhatsApp', 'Email', 'Contact Person',
      'Website', 'JustDial URL', 'Address', 'Area', 'Locality', 'City', 'Pincode', 
      'Landmark', 'Latitude', 'Longitude', 'Rating', 'Total Reviews', 'Verified',
      'Business Type', 'Category', 'Subcategory', 'Operating Status', 'Timings',
      'Services', 'Amenities', 'Facilities', 'Payment Modes', 'Price Range',
      'Established Year', 'Experience', 'Brand', 'Company', 'GST Number',
      'Response Time', 'Tags',
    ];

    const rows = businesses.map((b) => [
      b.name || '', b.VNumber || '', b.altphone?.join('; ') || '', b.wpnumber?.join('; ') || '',
      b.email || '', b.contactperson || '', b.weburl || '', b.jdurl || '', b.NewAddress || '',
      b.area || '', b.locality || '', b.city || '', b.pincode || '', b.landmark || '',
      b.lat || '', b.lon || '', b.compRating || '', b.totalReviews || '', b.verified || '',
      b.businessType || '', b.category || '', b.subcategory || '', b.opstring_status || '',
      b.opstring_timing || '', b.services || '', b.amenities || '', b.facilities || '',
      b.payment_modes?.join('; ') || '', b.price_range || '', b.established_year || '',
      b.experience || '', b.brand_name || '', b.company_name || '', b.gst_number || '',
      b.response_time || '', b.nwtaglin?.join('; ') || '',
    ]);

    const csvContent = [
      headers.map((h) => `"${h}"`).join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `justdial-businesses-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const disabled = businesses.length === 0;

  return (
    <div className="flex flex-wrap gap-3" data-testid="export-buttons">
      <Button
        variant="outline"
        onClick={exportToJSON}
        disabled={disabled}
        data-testid="button-export-json"
      >
        <FileJson className="w-4 h-4 mr-2" />
        Export JSON
      </Button>
      <Button
        variant="outline"
        onClick={exportToCSV}
        disabled={disabled}
        data-testid="button-export-csv"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Export CSV
      </Button>
      {businesses.length > 0 && (
        <span className="text-sm text-muted-foreground flex items-center">
          <Download className="w-4 h-4 mr-2" />
          {businesses.length} business{businesses.length !== 1 ? 'es' : ''} ready for export
        </span>
      )}
    </div>
  );
}
