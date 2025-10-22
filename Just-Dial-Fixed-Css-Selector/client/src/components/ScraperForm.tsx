import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { scraperInputSchema, type ScraperInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Search, Loader2, Cookie } from "lucide-react";

interface ScraperFormProps {
  onSubmit: (data: ScraperInput) => void;
  isLoading: boolean;
}

export function ScraperForm({ onSubmit, isLoading }: ScraperFormProps) {
  const form = useForm<ScraperInput>({
    resolver: zodResolver(scraperInputSchema),
    defaultValues: {
      location: "Mumbai",
      search: "restaurants",
      maxItems: 100,
      headless: true,
    },
  });

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Scraper Configuration</CardTitle>
        <CardDescription>Configure your JustDial scraping parameters</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-medium">
              Location
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="location"
                data-testid="input-location"
                {...form.register("location")}
                placeholder="e.g., Mumbai, Delhi, Bangalore"
                className="pl-10"
                disabled={isLoading}
              />
            </div>
            {form.formState.errors.location && (
              <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="search" className="text-sm font-medium">
              Search Term
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="search"
                data-testid="input-search"
                {...form.register("search")}
                placeholder="e.g., dentist, restaurants, plumbers"
                className="pl-10"
                disabled={isLoading}
              />
            </div>
            {form.formState.errors.search && (
              <p className="text-sm text-destructive">{form.formState.errors.search.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxItems" className="text-sm font-medium">
              Maximum Items (1-1000)
            </Label>
            <Input
              id="maxItems"
              data-testid="input-maxItems"
              type="number"
              {...form.register("maxItems", { valueAsNumber: true })}
              min={1}
              max={1000}
              disabled={isLoading}
            />
            {form.formState.errors.maxItems && (
              <p className="text-sm text-destructive">{form.formState.errors.maxItems.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cookies" className="text-sm font-medium flex items-center gap-2">
              <Cookie className="w-4 h-4" />
              Browser Cookies (Optional - Bypass Bot Detection)
            </Label>
            <Textarea
              id="cookies"
              data-testid="input-cookies"
              {...form.register("cookies")}
              placeholder='Paste cookies JSON here (e.g., [{"name":"session","value":"xyz","domain":".justdial.com"}])'
              className="font-mono text-xs min-h-[80px]"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              <strong>Recommended:</strong> Install "EditThisCookie" browser extension, visit JustDial.com, click the extension icon → Export. This captures ALL cookies including HttpOnly. See COOKIE_EXTRACTION_GUIDE.md for detailed instructions.
            </p>
            {form.formState.errors.cookies && (
              <p className="text-sm text-destructive">{form.formState.errors.cookies.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between py-3">
            <div className="space-y-1">
              <Label htmlFor="headless" className="text-sm font-medium">
                Headless Mode
              </Label>
              <p className="text-xs text-muted-foreground">
                Run browser in background (recommended)
              </p>
            </div>
            <Switch
              id="headless"
              data-testid="switch-headless"
              checked={form.watch("headless")}
              onCheckedChange={(checked) => form.setValue("headless", checked)}
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            data-testid="button-start-scraping"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Scraping...
              </>
            ) : (
              <>Start Scraping</>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
