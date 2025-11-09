import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://example.com";
  return [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/catalogue`, lastModified: new Date() },
    { url: `${baseUrl}/panier`, lastModified: new Date() },
    { url: `${baseUrl}/checkout`, lastModified: new Date() },
    { url: `${baseUrl}/compte`, lastModified: new Date() },
    { url: `${baseUrl}/mentions-legales`, lastModified: new Date() },
    { url: `${baseUrl}/cgv`, lastModified: new Date() },
    { url: `${baseUrl}/confidentialite`, lastModified: new Date() }
  ];
}
