import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "The Digital Hub | Haier Home Appliances",
  description: "Explore Haier home appliances with The Digital Hub. Product information, nationwide order enquiries and WhatsApp customer support.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.thedigitalhub.com.pk"),
  openGraph: { title: "The Digital Hub | Haier Home Appliances", description: "Bringing Smart Living Home.", type: "website" }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
