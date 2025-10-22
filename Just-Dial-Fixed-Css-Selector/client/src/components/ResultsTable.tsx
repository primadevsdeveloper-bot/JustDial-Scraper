import { useState } from "react";
import { type BusinessData } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronDown, ChevronUp, Star, Phone, Globe, MapPin, Building2 } from "lucide-react";

interface ResultsTableProps {
  businesses: BusinessData[];
}

export function ResultsTable({ businesses }: ResultsTableProps) {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  if (businesses.length === 0) {
    return (
      <Card data-testid="results-table-empty">
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center text-center">
            <Building2 className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Results Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Start scraping to extract business data from JustDial. Results will appear here in
              real-time.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl" data-testid="results-table">
      <CardHeader>
        <CardTitle className="text-lg font-medium">
          Extracted Businesses ({businesses.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead className="min-w-[250px] font-medium">Business Name</TableHead>
                <TableHead className="min-w-[150px] font-medium">Contact</TableHead>
                <TableHead className="min-w-[120px] font-medium">Rating</TableHead>
                <TableHead className="min-w-[200px] font-medium">Location</TableHead>
                <TableHead className="min-w-[120px] font-medium">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {businesses.map((business, index) => (
                <>
                  <TableRow
                    key={index}
                    className="hover-elevate cursor-pointer"
                    onClick={() => setExpandedRow(expandedRow === index ? null : index)}
                    data-testid={`row-business-${index}`}
                  >
                    <TableCell>
                      <Button variant="ghost" size="icon" className="w-8 h-8">
                        {expandedRow === index ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell className="font-medium" data-testid={`text-name-${index}`}>
                      {business.name || 'N/A'}
                    </TableCell>
                    <TableCell data-testid={`text-contact-${index}`}>
                      {business.VNumber ? (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span className="font-mono text-sm">{business.VNumber}</span>
                        </div>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell data-testid={`text-rating-${index}`}>
                      {business.compRating ? (
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 fill-chart-3 text-chart-3" />
                          <span className="font-medium">{business.compRating}</span>
                          {business.totalReviews && (
                            <span className="text-xs text-muted-foreground">
                              ({business.totalReviews})
                            </span>
                          )}
                        </div>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell data-testid={`text-location-${index}`}>
                      {business.area || business.city ? (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                          <span className="text-sm truncate">
                            {[business.area, business.city].filter(Boolean).join(', ')}
                          </span>
                        </div>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell data-testid={`status-${index}`}>
                      <div className="flex gap-2">
                        {business.verified && (
                          <Badge variant="secondary">Verified</Badge>
                        )}
                        {business.opennow === 1 && (
                          <Badge variant="default" className="bg-chart-2 text-white">
                            Open
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>

                  {expandedRow === index && (
                    <TableRow data-testid={`expanded-row-${index}`}>
                      <TableCell colSpan={6} className="bg-muted/30">
                        <div className="py-4 px-2 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {business.NewAddress && <DetailField label="Address" value={business.NewAddress} icon={MapPin} />}
                            {business.weburl && <DetailField label="Website" value={business.weburl} icon={Globe} link />}
                            {business.jdurl && <DetailField label="JustDial URL" value={business.jdurl} link />}
                            {business.wpnumber && business.wpnumber.length > 0 && <DetailField label="WhatsApp" value={business.wpnumber.join(', ')} icon={Phone} />}
                            {business.altphone && business.altphone.length > 0 && <DetailField label="Alt Phones" value={business.altphone.join(', ')} icon={Phone} />}
                            {business.email && <DetailField label="Email" value={business.email} />}
                            {business.contactperson && <DetailField label="Contact Person" value={business.contactperson} />}
                            {business.pincode && <DetailField label="Pincode" value={business.pincode} />}
                            {business.locality && <DetailField label="Locality" value={business.locality} />}
                            {business.landmark && <DetailField label="Landmark" value={business.landmark} />}
                            {business.businessType && <DetailField label="Business Type" value={business.businessType} />}
                            {business.category && <DetailField label="Category" value={business.category} />}
                            {business.subcategory && <DetailField label="Subcategory" value={business.subcategory} />}
                            {business.opstring_timing && <DetailField label="Timings" value={business.opstring_timing} />}
                            {business.established_year && <DetailField label="Established" value={business.established_year} />}
                            {business.experience && <DetailField label="Experience" value={business.experience} />}
                            {business.services && <DetailField label="Services" value={business.services} />}
                            {business.amenities && <DetailField label="Amenities" value={business.amenities} />}
                            {business.facilities && <DetailField label="Facilities" value={business.facilities} />}
                            {business.payment_modes && business.payment_modes.length > 0 && <DetailField label="Payment" value={business.payment_modes.join(', ')} />}
                            {business.price_range && <DetailField label="Price Range" value={business.price_range} />}
                            {business.brand_name && <DetailField label="Brand" value={business.brand_name} />}
                            {business.company_name && <DetailField label="Company" value={business.company_name} />}
                            {business.gst_number && <DetailField label="GST" value={business.gst_number} />}
                            {business.response_time && <DetailField label="Response Time" value={business.response_time} />}
                            {business.lat && business.lon && <DetailField label="Coordinates" value={`${business.lat}, ${business.lon}`} />}
                          </div>

                          {business.nwtaglin && business.nwtaglin.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Tags:</p>
                              <div className="flex flex-wrap gap-2">
                                {business.nwtaglin.map((tag, i) => (
                                  <Badge key={i} variant="secondary">{tag}</Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {business.dimages && business.dimages.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Images ({business.dimages.length}):</p>
                              <div className="flex gap-2 overflow-x-auto">
                                {business.dimages.slice(0, 5).map((img, i) => (
                                  <img key={i} src={img} alt={`${business.name} - ${i + 1}`} className="w-24 h-24 object-cover rounded-md" />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function DetailField({
  label,
  value,
  icon: Icon,
  link = false,
}: {
  label: string;
  value: string;
  icon?: React.ElementType;
  link?: boolean;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-muted-foreground" />}
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      {link ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline break-all"
        >
          {value}
        </a>
      ) : (
        <p className="text-sm break-all">{value}</p>
      )}
    </div>
  );
}
