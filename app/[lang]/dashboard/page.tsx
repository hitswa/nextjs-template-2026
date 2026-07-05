import { notFound } from "next/navigation";
import { hasLocale } from "../../i18n/config";
import { getDictionary } from "../../i18n/dictionaries";
import { DashboardShell } from "./dashboard-shell";

/*
 * Server wrapper: resolves the locale, loads the dictionary on the
 * server (translation files never reach the client bundle), and hands
 * the strings to the client shell as props.
 */
export default async function DashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  return <DashboardShell dict={dict} lang={lang} />;
}
