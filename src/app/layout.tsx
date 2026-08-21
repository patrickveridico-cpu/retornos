import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Criar Retorno | Resgate 116",
  description: "Gerador de artes de guincho retornando da Resgate 116",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
